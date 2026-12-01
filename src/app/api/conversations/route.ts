import { desc, eq, inArray, or } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { conversations, entitlements, meetPlans, profiles } from "@/db/schema";
import { generateAvatarDataUri } from "@/domain/avatars";
import { holdsActiveSlot, type ConversationState } from "@/domain/lifecycle";
import { withAuth } from "@/lib/authz";
import { syncConversationLifecycle } from "@/lib/conversation-sync";
import { getServerNow } from "@/lib/server-clock";

export const GET = withAuth(async (_req, user) => {
  const db = getDb();
  const now = await getServerNow();

  const rawConvs = await db
    .select()
    .from(conversations)
    .where(or(eq(conversations.userLo, user.id), eq(conversations.userHi, user.id)))
    .orderBy(desc(conversations.lastMessageAt), desc(conversations.createdAt));

  const synced = await Promise.all(rawConvs.map((c) => syncConversationLifecycle(c, now)));

  const otherIds = synced.map((c) => (c.userLo === user.id ? c.userHi : c.userLo));
  const otherProfiles =
    otherIds.length > 0
      ? await db.select().from(profiles).where(inArray(profiles.userId, otherIds))
      : [];
  const profileMap = new Map(otherProfiles.map((p) => [p.userId, p]));

  const convIds = synced.map((c) => c.id);
  const plans =
    convIds.length > 0
      ? await db.select().from(meetPlans).where(inArray(meetPlans.conversationId, convIds))
      : [];
  const planMap = new Map(plans.map((p) => [p.conversationId, p]));

  const [ent] = await db
    .select()
    .from(entitlements)
    .where(eq(entitlements.userId, user.id))
    .limit(1);
  const maxSlots = ent && ent.expiresAt > now ? ent.maxSlots : 3;
  const activeSlotsUsed = synced.filter((c) =>
    holdsActiveSlot(c.state as ConversationState)
  ).length;

  return NextResponse.json({
    activeSlotsUsed,
    maxSlots,
    conversations: synced.map((c) => {
      const otherId = c.userLo === user.id ? c.userHi : c.userLo;
      const p = profileMap.get(otherId);
      const plan = planMap.get(c.id);
      return {
        id: c.id,
        state: c.state,
        lastMessageAt: c.lastMessageAt,
        revivedCount: c.revivedCount,
        createdAt: c.createdAt,
        otherUser: p
          ? {
              id: p.userId,
              firstName: p.firstName,
              age: p.age,
              city: p.city,
              roleTitle: p.roleTitle,
              avatarDataUri: generateAvatarDataUri(p.avatarSeed),
            }
          : null,
        meetPlan: plan ?? null,
      };
    }),
  });
});
