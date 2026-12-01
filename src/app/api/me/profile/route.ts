import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { entitlements, privacyRules, profiles, users } from "@/db/schema";
import { withAuth } from "@/lib/authz";
import { track } from "@/lib/events";

const ProfileSchema = z.object({
  firstName: z.string().trim().min(2).max(40),
  age: z.number().int().min(18).max(99),
  gender: z.enum(["woman", "man", "non_binary", "self_describe"]),
  interestedIn: z.array(z.enum(["woman", "man", "non_binary", "self_describe"])).min(1),
  minAgePref: z.number().int().min(18).max(99),
  maxAgePref: z.number().int().min(18).max(99),
  city: z.string().trim().min(2).max(60),
  roleTitle: z.string().trim().min(2).max(60),
  intent: z.enum(["long_term", "serious_dating", "getting_to_know", "friends_first"]),
  timeline: z.string().trim().min(2).max(40).default("6-12 months"),
  movedForWork: z.boolean().default(true),
  batchYear: z.number().int().min(2005).max(2030).nullable().optional(),
  prompts: z
    .array(
      z.object({
        prompt: z.string().min(3).max(120),
        answer: z.string().trim().min(5).max(300),
      })
    )
    .min(1)
    .max(3),
  interests: z.array(z.string().trim().min(2).max(30)).min(1).max(8),
  valuesVector: z.array(z.number().int().min(-2).max(2)).length(8),
  avatarSeed: z.string().min(2).max(60),
  letMeMessageFirst: z.boolean().optional(),
});

export const GET = withAuth(async (_req, user) => {
  const db = getDb();
  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.userId, user.id))
    .limit(1);

  const rules = await db
    .select({ hiddenDomain: privacyRules.hiddenDomain })
    .from(privacyRules)
    .where(eq(privacyRules.userId, user.id));

  const activeEntitlement = await db
    .select()
    .from(entitlements)
    .where(eq(entitlements.userId, user.id))
    .limit(1);

  return NextResponse.json({
    profile: profile ?? null,
    hiddenDomains: rules.map((r) => r.hiddenDomain),
    maxSlots:
      activeEntitlement[0] && activeEntitlement[0].expiresAt > new Date()
        ? activeEntitlement[0].maxSlots
        : 3,
    isPlus: Boolean(activeEntitlement[0] && activeEntitlement[0].expiresAt > new Date()),
  });
});

export const PUT = withAuth(async (req, user) => {
  const parsed = ProfileSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid profile fields." }, { status: 400 });
  }

  const db = getDb();
  const [u] = await db
    .select({ emailLower: users.emailLower })
    .from(users)
    .where(eq(users.id, user.id))
    .limit(1);

  const emailDomain = u?.emailLower.split("@")[1] ?? "unknown.in";
  const now = new Date();
  const data = parsed.data;

  const existing = await db
    .select({ onboardedAt: profiles.onboardedAt })
    .from(profiles)
    .where(eq(profiles.userId, user.id))
    .limit(1);

  const isFirstOnboard = existing.length === 0 || !existing[0].onboardedAt;

  await db
    .insert(profiles)
    .values({
      userId: user.id,
      firstName: data.firstName,
      age: data.age,
      gender: data.gender,
      interestedIn: data.interestedIn,
      minAgePref: data.minAgePref,
      maxAgePref: Math.max(data.minAgePref, data.maxAgePref),
      city: data.city,
      roleTitle: data.roleTitle,
      intent: data.intent,
      timeline: data.timeline,
      movedForWork: data.movedForWork,
      batchYear: data.batchYear ?? null,
      prompts: data.prompts,
      interests: data.interests,
      valuesVector: data.valuesVector,
      avatarSeed: data.avatarSeed,
      emailDomain,
      letMeMessageFirst: data.letMeMessageFirst ?? false,
      onboardedAt: now,
      lastActiveAt: now,
    })
    .onConflictDoUpdate({
      target: profiles.userId,
      set: {
        firstName: data.firstName,
        age: data.age,
        gender: data.gender,
        interestedIn: data.interestedIn,
        minAgePref: data.minAgePref,
        maxAgePref: Math.max(data.minAgePref, data.maxAgePref),
        city: data.city,
        roleTitle: data.roleTitle,
        intent: data.intent,
        timeline: data.timeline,
        movedForWork: data.movedForWork,
        batchYear: data.batchYear ?? null,
        prompts: data.prompts,
        interests: data.interests,
        valuesVector: data.valuesVector,
        avatarSeed: data.avatarSeed,
        letMeMessageFirst: data.letMeMessageFirst ?? false,
        onboardedAt: existing[0]?.onboardedAt ?? now,
        lastActiveAt: now,
      },
    });

  if (isFirstOnboard) {
    await track("onboarded", user.id);
  }

  return NextResponse.json({ ok: true });
});
