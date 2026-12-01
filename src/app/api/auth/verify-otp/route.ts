import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { otpTokens, users } from "@/db/schema";
import { createSession, hashToken } from "@/lib/auth";
import { track } from "@/lib/events";

const VerifySchema = z.object({
  email: z.string().email(),
  code: z.string().length(6),
});

export async function POST(req: Request) {
  const parsed = VerifySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid verification code format." }, { status: 400 });
  }

  const emailLower = parsed.data.email.trim().toLowerCase();
  const db = getDb();
  const now = new Date();

  const tokens = await db
    .select()
    .from(otpTokens)
    .where(eq(otpTokens.emailLower, emailLower))
    .orderBy(desc(otpTokens.createdAt))
    .limit(1);

  if (tokens.length === 0) {
    return NextResponse.json({ error: "Invalid or expired code." }, { status: 400 });
  }

  const token = tokens[0];
  if (token.lockedUntil && token.lockedUntil > now) {
    return NextResponse.json(
      { error: "Too many incorrect attempts. Locked for 15 minutes." },
      { status: 429 }
    );
  }

  if (token.expiresAt <= now) {
    return NextResponse.json({ error: "Verification code expired." }, { status: 400 });
  }

  if (hashToken(parsed.data.code) !== token.codeHash) {
    const nextAttempts = token.attempts + 1;
    await db
      .update(otpTokens)
      .set({
        attempts: nextAttempts,
        lockedUntil: nextAttempts >= 5 ? new Date(now.getTime() + 15 * 60 * 1000) : null,
      })
      .where(eq(otpTokens.id, token.id));

    return NextResponse.json({ error: "Invalid or expired code." }, { status: 400 });
  }

  const [user] = await db
    .update(users)
    .set({ isActive: true })
    .where(eq(users.emailLower, emailLower))
    .returning({ id: users.id });

  if (!user) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }

  await db.delete(otpTokens).where(eq(otpTokens.emailLower, emailLower));
  await createSession(user.id);
  await track("signup", user.id);

  return NextResponse.json({ ok: true });
}
