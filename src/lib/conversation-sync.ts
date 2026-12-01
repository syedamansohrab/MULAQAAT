import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { conversations, meetPlans } from "@/db/schema";
import { transitionConversation, type ConversationState } from "@/domain/lifecycle";

export async function syncConversationLifecycle(
  conv: typeof conversations.$inferSelect,
  now: Date
): Promise<typeof conversations.$inferSelect> {
  const db = getDb();
  const [latestMeet] = await db
    .select()
    .from(meetPlans)
    .where(eq(meetPlans.conversationId, conv.id))
    .orderBy(desc(meetPlans.createdAt))
    .limit(1);

  const res = transitionConversation(
    {
      state: conv.state as ConversationState,
      lastMessageAt: conv.lastMessageAt,
      createdAt: conv.createdAt,
      restingAt: conv.restingAt,
      meetTime: latestMeet?.acceptedSlot ?? null,
      checkinStartedAt: conv.checkinStartedAt,
      revivedCount: conv.revivedCount,
    },
    { type: "TICK" },
    now
  );

  if (res.ok && res.changed) {
    const [updated] = await db
      .update(conversations)
      .set({
        state: res.nextState,
        restingAt: res.restingAt,
        checkinStartedAt: res.checkinStartedAt,
        revivedCount: res.revivedCount,
      })
      .where(eq(conversations.id, conv.id))
      .returning();
    return updated ?? conv;
  }

  return conv;
}
