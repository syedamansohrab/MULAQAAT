import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { destroyAllUserSessions, verifyPassword } from "@/lib/auth";
import { withAuth } from "@/lib/authz";

const DeleteSchema = z.object({
  action: z.enum(["request", "cancel"]),
  password: z.string().optional(),
});

export const POST = withAuth(async (req, user) => {
  const parsed = DeleteSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const db = getDb();
  if (parsed.data.action === "cancel") {
    await db
      .update(users)
      .set({ deletionRequestedAt: null })
      .where(eq(users.id, user.id));
    return NextResponse.json({ ok: true, status: "cancelled" });
  }

  if (!user.isDemo) {
    const [u] = await db
      .select({ passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.id, user.id))
      .limit(1);
    if (!u || !parsed.data.password || !(await verifyPassword(parsed.data.password, u.passwordHash))) {
      return NextResponse.json({ error: "Password verification required." }, { status: 403 });
    }
  }

  const now = new Date();
  await db.update(users).set({ deletionRequestedAt: now }).where(eq(users.id, user.id));
  await destroyAllUserSessions(user.id);

  return NextResponse.json({
    ok: true,
    status: "scheduled",
    deleteAfter: new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString(),
  });
});
