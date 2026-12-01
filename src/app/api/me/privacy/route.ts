import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { privacyRules, profiles } from "@/db/schema";
import { withAuth } from "@/lib/authz";

const PrivacySchema = z.object({
  hiddenDomains: z.array(z.string().trim().min(3).max(120)).max(20),
  isPaused: z.boolean().optional(),
});

export const GET = withAuth(async (_req, user) => {
  const db = getDb();
  const rules = await db
    .select({ hiddenDomain: privacyRules.hiddenDomain })
    .from(privacyRules)
    .where(eq(privacyRules.userId, user.id));

  const [profile] = await db
    .select({ isPaused: profiles.isPaused })
    .from(profiles)
    .where(eq(profiles.userId, user.id))
    .limit(1);

  return NextResponse.json({
    hiddenDomains: rules.map((r) => r.hiddenDomain),
    isPaused: profile?.isPaused ?? false,
  });
});

export const PUT = withAuth(async (req, user) => {
  const parsed = PrivacySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid privacy settings" }, { status: 400 });
  }

  const db = getDb();
  const normalized = Array.from(
    new Set(parsed.data.hiddenDomains.map((d) => d.toLowerCase().replace(/^@/, "")))
  );

  await db.delete(privacyRules).where(eq(privacyRules.userId, user.id));
  if (normalized.length > 0) {
    await db
      .insert(privacyRules)
      .values(normalized.map((hiddenDomain) => ({ userId: user.id, hiddenDomain })));
  }

  if (typeof parsed.data.isPaused === "boolean") {
    await db
      .update(profiles)
      .set({ isPaused: parsed.data.isPaused })
      .where(eq(profiles.userId, user.id));
  }

  return NextResponse.json({ ok: true, hiddenDomains: normalized });
});
