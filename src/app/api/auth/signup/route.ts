import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { consents, otpTokens, users } from "@/db/schema";
import { isAdult, parseDob } from "@/domain/age";
import { generateOtpCode, hashPassword, hashToken } from "@/lib/auth";
import { getMailer } from "@/lib/mailer";
import { checkRateLimit } from "@/lib/rate-limit";

const SignupSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(10, "Password must be at least 10 characters").max(128),
  dob: z.string(),
  consents: z.object({
    termsAndPrivacy: z.literal(true),
    profileMatching: z.literal(true),
  }),
});

export async function POST(req: Request) {
  const parsed = SignupSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your email, password (10+ chars), DOB, and required consents." },
      { status: 400 }
    );
  }

  const dobDate = parseDob(parsed.data.dob);
  if (!dobDate || !isAdult(dobDate, new Date())) {
    // FR-A2: Under-18 is rejected, no account row created, no DOB stored.
    return NextResponse.json(
      { error: "You must be 18 or older to use Mulaqaat." },
      { status: 403 }
    );
  }

  const emailLower = parsed.data.email.trim().toLowerCase();
  const rl = await checkRateLimit(`signup:${emailLower}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many attempts. Please wait 15 minutes." }, { status: 429 });
  }

  const db = getDb();
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.emailLower, emailLower))
    .limit(1);

  let devPreviewCode: string | undefined;

  if (existing.length === 0) {
    const passwordHash = await hashPassword(parsed.data.password);
    const [created] = await db
      .insert(users)
      .values({
        emailLower,
        passwordHash,
        role: "member",
        isDemo: false,
        isActive: false, // Activated upon OTP verification
      })
      .returning({ id: users.id });

    await db.insert(consents).values([
      { userId: created.id, version: "1.0", purpose: "terms_and_privacy", granted: true },
      { userId: created.id, version: "1.0", purpose: "profile_matching", granted: true },
    ]);

    const code = generateOtpCode();
    await db.insert(otpTokens).values({
      emailLower,
      codeHash: hashToken(code),
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    const mailRes = await getMailer().send({
      to: emailLower,
      subject: "Your Mulaqaat verification code",
      text: `Your Mulaqaat verification code is ${code}. It expires in 10 minutes.`,
    });
    devPreviewCode = mailRes.devPreviewCode;
  }

  // FR-A1: Generic response regardless of whether email already exists (no enumeration)
  return NextResponse.json({
    ok: true,
    message: "If your email is eligible, a 6-digit verification code has been sent.",
    ...(devPreviewCode ? { devPreviewCode } : {}),
  });
}
