import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { conversations, meetFeedback, meetPlans } from "@/db/schema";
import { transitionConversation, type ConversationState } from "@/domain/lifecycle";
import { assertParticipant, ForbiddenError, withAuth } from "@/lib/authz";
import { track } from "@/lib/events";
import { getServerNow } from "@/lib/server-clock";

const CheckinSchema = z.object({
  feltSafe: z.boolean(),
  wouldMeetAgain: z.boolean(),
  matchedProfile: z.boolean(),
  notes: z.string().trim().max(400).optional(),
});

export const POST = withAuth<{ params: Promise<{ id: string }> }>(
  async (req, user, context) => {
    const { id } = await context.params;
    const parsed = CheckinSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid check-in data" }, { status: 400 });
    }

    const db = getDb();
    const now = await getServerNow();
    const [conv] = await db
      .select()
      .from(conversations)
      .where(eq(conversations.id, id))
      .limit(1);

    if (!conv) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    try {
      assertParticipant(user.id, conv.userLo, conv.userHi);
    } catch (e) {
      if (e instanceof ForbiddenError) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      throw e;
    }

    const [plan] = await db
      .select()
      .from(meetPlans)
      .where(eq(meetPlans.conversationId, conv.id))
      .limit(1);

    if (!plan) {
      return NextResponse.json({ error: "No meet plan found" }, { status: 404 });
    }

    await db.insert(meetFeedback).values({
      meetPlanId: plan.id,
      userId: user.id,
      feltSafe: parsed.data.feltSafe,
      wouldMeetAgain: parsed.data.wouldMeetAgain,
      matchedProfile: parsed.data.matchedProfile,
      notes: parsed.data.notes ?? null,
    });

    const res = transitionConversation(
      {
        state: conv.state as ConversationState,
        lastMessageAt: conv.lastMessageAt,
        createdAt: conv.createdAt,
        restingAt: conv.restingAt,
        meetTime: plan.acceptedSlot,
        checkinStartedAt: conv.checkinStartedAt,
        revivedCount: conv.revivedCount,
      },
      { type: "CHECKIN_SUBMITTED" },
      now
    );

    if (res.ok && res.changed) {
      await db
        .update(conversations)
        .set({ state: res.nextState })
        .where(eq(conversations.id, conv.id));
    }

    await track("meet_reported", user.id, { feltSafe: parsed.data.feltSafe });

    return NextResponse.json({ ok: true });
  }
);
