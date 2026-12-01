import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { conversations, messages } from "@/db/schema";
import { transitionConversation, type ConversationState } from "@/domain/lifecycle";
import { assertParticipant, ForbiddenError, withAuth } from "@/lib/authz";
import { getServerNow } from "@/lib/server-clock";

const ExitSchema = z.object({
  note: z.string().trim().min(5).max(300),
});

export const POST = withAuth<{ params: Promise<{ id: string }> }>(
  async (req, user, context) => {
    const { id } = await context.params;
    const parsed = ExitSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Please choose or write a kind closing note." }, { status: 400 });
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

    const res = transitionConversation(
      {
        state: conv.state as ConversationState,
        lastMessageAt: conv.lastMessageAt,
        createdAt: conv.createdAt,
        restingAt: conv.restingAt,
        meetTime: null,
        checkinStartedAt: conv.checkinStartedAt,
        revivedCount: conv.revivedCount,
      },
      { type: "KIND_EXIT", actorId: user.id },
      now
    );

    if (!res.ok) {
      return NextResponse.json({ error: res.reason }, { status: 409 });
    }

    await db
      .insert(messages)
      .values({
        conversationId: conv.id,
        senderId: user.id,
        clientMsgId: `kind-exit-${user.id}-${now.getTime()}`,
        body: parsed.data.note,
        isDemoPersona: false,
        scamFlags: [],
      })
      .onConflictDoNothing();

    await db
      .update(conversations)
      .set({ state: res.nextState })
      .where(eq(conversations.id, conv.id));

    return NextResponse.json({ ok: true, state: res.nextState });
  }
);
