import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { profiles, users } from "@/db/schema";
import { createSession, verifyPassword } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  const parsed = LoginSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 400 });
  }

  const emailLower = parsed.data.email.trim().toLowerCase();
  const rl = await checkRateLimit(`login:${emailLower}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many login attempts. Please wait." }, { status: 429 });
  }

  const db = getDb();
  const found = await db
    .select()
    .from(users)
    .where(eq(users.emailLower, emailLower))
    .limit(1);

  if (found.length === 0 || !found[0].isActive) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const ok = await verifyPassword(parsed.data.password, found[0].passwordHash);
  if (!ok) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  await createSession(found[0].id);

  const profile = await db
    .select({ onboardedAt: profiles.onboardedAt })
    .from(profiles)
    .where(eq(profiles.userId, found[0].id))
    .limit(1);

  return NextResponse.json({
    ok: true,
    role: found[0].role,
    onboarded: Boolean(profile[0]?.onboardedAt),
  });
}
