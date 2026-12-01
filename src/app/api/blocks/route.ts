import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { blocks, conversations } from "@/db/schema";
import { withAuth } from "@/lib/authz";

const BlockSchema = z.object({
  blockedUserId: z.string().uuid(),
});

export const POST = withAuth(async (req, user) => {
  const parsed = BlockSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
  }

  const targetId = parsed.data.blockedUserId;
  if (targetId === user.id) {
    return NextResponse.json({ error: "Cannot block yourself" }, { status: 400 });
  }

  const db = getDb();
  await db
    .insert(blocks)
    .values({ blockerId: user.id, blockedId: targetId })
    .onConflictDoNothing();

  const [userLo, userHi] = user.id < targetId ? [user.id, targetId] : [targetId, user.id];
  await db
    .update(conversations)
    .set({ state: "CLOSED_BLOCKED" })
    .where(and(eq(conversations.userLo, userLo), eq(conversations.userHi, userHi)));

  return NextResponse.json({ ok: true });
});
