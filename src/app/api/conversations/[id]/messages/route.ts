import { and, asc, eq, gt } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { conversations, meetPlans, messages, profiles, users } from "@/db/schema";
import { generateAvatarDataUri } from "@/domain/avatars";
import { transitionConversation, type ConversationState } from "@/domain/lifecycle";
import { evaluateMessageSafety } from "@/domain/scam-rules";
import { assertParticipant, ForbiddenError, withAuth } from "@/lib/authz";
import { syncConversationLifecycle } from "@/lib/conversation-sync";
import { generateDemoPersonaReply } from "@/lib/demo-persona";
import { track } from "@/lib/events";
import { getServerNow } from "@/lib/server-clock";

const SendMessageSchema = z.object({
  body: z.string().trim().min(1).max(1000),
  clientMsgId: z.string().min(4).max(100),
  acknowledgeWarning: z.boolean().optional(),
});

export const GET = withAuth<{ params: Promise<{ id: string }> }>(
  async (req, user, context) => {
    const { id } = await context.params;
    const db = getDb();
    const now = await getServerNow();

    const [rawConv] = await db
      .select()
      .from(conversations)
      .where(eq(conversations.id, id))
      .limit(1);

    if (!rawConv) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    try {
      assertParticipant(user.id, rawConv.userLo, rawConv.userHi);
    } catch (e) {
      if (e instanceof ForbiddenError) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      throw e;
    }

    const conv = await syncConversationLifecycle(rawConv, now);
    const otherId = conv.userLo === user.id ? conv.userHi : conv.userLo;

    const [otherProfile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.userId, otherId))
      .limit(1);

    const [meetPlan] = await db
      .select()
      .from(meetPlans)
      .where(eq(meetPlans.conversationId, conv.id))
      .limit(1);

    const url = new URL(req.url);
    const after = url.searchParams.get("after");
    const afterDate = after ? new Date(after) : null;

    const msgs = await db
      .select()
      .from(messages)
      .where(
        afterDate && !Number.isNaN(afterDate.getTime())
          ? and(eq(messages.conversationId, conv.id), gt(messages.createdAt, afterDate))
          : eq(messages.conversationId, conv.id)
      )
      .orderBy(asc(messages.createdAt));

    return NextResponse.json({
      conversation: {
        id: conv.id,
        state: conv.state,
        revivedCount: conv.revivedCount,
        lastMessageAt: conv.lastMessageAt,
      },
      otherUser: otherProfile
        ? {
            id: otherProfile.userId,
            firstName: otherProfile.firstName,
            age: otherProfile.age,
            city: otherProfile.city,
            roleTitle: otherProfile.roleTitle,
            avatarDataUri: generateAvatarDataUri(otherProfile.avatarSeed),
          }
        : null,
      meetPlan: meetPlan ?? null,
      messages: msgs,
    });
  }
);

export const POST = withAuth<{ params: Promise<{ id: string }> }>(
  async (req, user, context) => {
    const { id } = await context.params;
    const parsed = SendMessageSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Message must be 1–1000 characters." }, { status: 400 });
    }

    const db = getDb();
    const now = await getServerNow();

    const [rawConv] = await db
      .select()
      .from(conversations)
      .where(eq(conversations.id, id))
      .limit(1);

    if (!rawConv) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    try {
      assertParticipant(user.id, rawConv.userLo, rawConv.userHi);
    } catch (e) {
      if (e instanceof ForbiddenError) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      throw e;
    }

    const conv = await syncConversationLifecycle(rawConv, now);
    const transition = transitionConversation(
      {
        state: conv.state as ConversationState,
        lastMessageAt: conv.lastMessageAt,
        createdAt: conv.createdAt,
        restingAt: conv.restingAt,
        meetTime: null,
        checkinStartedAt: conv.checkinStartedAt,
        revivedCount: conv.revivedCount,
      },
      { type: "MESSAGE_SENT", senderId: user.id },
      now
    );

    if (!transition.ok) {
      return NextResponse.json({ error: transition.reason }, { status: 409 });
    }

    const existingMsgs = await db
      .select({ id: messages.id, isDemoPersona: messages.isDemoPersona })
      .from(messages)
      .where(eq(messages.conversationId, conv.id));

    const humanMessageCount = existingMsgs.filter((m) => !m.isDemoPersona).length;
    const isMeetPlanned = conv.state === "MEET_PLANNED" || conv.state === "MET";
    const safety = evaluateMessageSafety(
      parsed.data.body,
      humanMessageCount + 1,
      isMeetPlanned
    );
    if (safety.action === "block") {
      return NextResponse.json(
        { error: safety.reason, safetyAction: "block", flags: safety.flags },
        { status: 422 }
      );
    }

    if (safety.action === "warn" && !parsed.data.acknowledgeWarning) {
      return NextResponse.json(
        { error: safety.reason, safetyAction: "warn", flags: safety.flags },
        { status: 422 }
      );
    }

    const [inserted] = await db
      .insert(messages)
      .values({
        conversationId: conv.id,
        senderId: user.id,
        clientMsgId: parsed.data.clientMsgId,
        body: parsed.data.body,
        isDemoPersona: false,
        scamFlags: safety.flags,
      })
      .onConflictDoNothing()
      .returning();

    await db
      .update(conversations)
      .set({
        state: transition.nextState,
        lastMessageAt: now,
        lastSenderId: user.id,
      })
      .where(eq(conversations.id, conv.id));

    if (existingMsgs.length === 0) {
      await track("first_reply", user.id);
    }

    // Demo persona auto-reply if counterpart is a demo profile
    const otherId = conv.userLo === user.id ? conv.userHi : conv.userLo;
    const [otherUser] = await db
      .select({ isDemo: users.isDemo })
      .from(users)
      .where(eq(users.id, otherId))
      .limit(1);

    let personaReply = null;
    if (otherUser?.isDemo) {
      const [otherProfile] = await db
        .select({ firstName: profiles.firstName })
        .from(profiles)
        .where(eq(profiles.userId, otherId))
        .limit(1);
      const replyBody = generateDemoPersonaReply(
        otherProfile?.firstName ?? "Demo",
        parsed.data.body,
        existingMsgs.length
      );
      if (replyBody) {
        const [pMsg] = await db
          .insert(messages)
          .values({
            conversationId: conv.id,
            senderId: otherId,
            clientMsgId: `persona-${parsed.data.clientMsgId}`,
            body: replyBody,
            isDemoPersona: true,
            scamFlags: [],
          })
          .onConflictDoNothing()
          .returning();
        personaReply = pMsg ?? null;
      }
    }

    return NextResponse.json({
      ok: true,
      message: inserted ?? null,
      personaReply,
      state: transition.nextState,
    });
  }
);
