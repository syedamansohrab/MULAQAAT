import { and, desc, eq, gte, inArray, or } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { blocks, dailyIntros, privacyRules, profiles, users } from "@/db/schema";
import { generateAvatarDataUri } from "@/domain/avatars";
import {
  computeExposureCap,
  generateTodaysThree,
  type CandidateForMatching,
  type GenderOption,
  type IntentType,
  type MemberForMatching,
} from "@/domain/matching";
import { withAuth } from "@/lib/authz";
import { getIstDateString } from "@/lib/clock";
import { track } from "@/lib/events";
import { getServerNow } from "@/lib/server-clock";

export const GET = withAuth(async (req, user) => {
  const db = getDb();
  const now = await getServerNow();
  const todayStr = getIstDateString(now);
  const isSilentPoll = new URL(req.url).searchParams.get("silent") === "1";

  const [myProfile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.userId, user.id))
    .limit(1);

  if (!myProfile || !myProfile.onboardedAt) {
    return NextResponse.json({ needsOnboarding: true, intros: [] });
  }

  // Check if already generated for today (highest compatibility score first)
  let existing = await db
    .select()
    .from(dailyIntros)
    .where(and(eq(dailyIntros.userId, user.id), eq(dailyIntros.introDate, todayStr)))
    .orderBy(desc(dailyIntros.score));

  if (existing.length === 0 && !myProfile.isPaused) {
    const allProfiles = await db
      .select({
        profile: profiles,
        isActive: users.isActive,
        isDemo: users.isDemo,
      })
      .from(profiles)
      .innerJoin(users, eq(profiles.userId, users.id));

    const allRules = await db.select().from(privacyRules);
    const rulesByUser = new Map<string, string[]>();
    for (const r of allRules) {
      const arr = rulesByUser.get(r.userId) ?? [];
      arr.push(r.hiddenDomain);
      rulesByUser.set(r.userId, arr);
    }

    const userBlocks = await db
      .select()
      .from(blocks)
      .where(or(eq(blocks.blockerId, user.id), eq(blocks.blockedId, user.id)));
    const blockedIds = new Set<string>();
    for (const b of userBlocks) {
      blockedIds.add(b.blockerId === user.id ? b.blockedId : b.blockerId);
    }

    const cutoff30d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const recentIntros = await db
      .select({ candidateId: dailyIntros.candidateId })
      .from(dailyIntros)
      .where(and(eq(dailyIntros.userId, user.id), gte(dailyIntros.createdAt, cutoff30d)));
    const seenIds = new Set(recentIntros.map((r) => r.candidateId));

    const todaysExposures = await db
      .select({ candidateId: dailyIntros.candidateId })
      .from(dailyIntros)
      .where(eq(dailyIntros.introDate, todayStr));
    const exposureCounts = new Map<string, number>();
    for (const e of todaysExposures) {
      exposureCounts.set(e.candidateId, (exposureCounts.get(e.candidateId) ?? 0) + 1);
    }

    const cap = computeExposureCap(allProfiles.length, Math.max(1, allProfiles.length / 2));

    const member: MemberForMatching = {
      id: user.id,
      age: myProfile.age,
      gender: myProfile.gender as GenderOption,
      interestedIn: myProfile.interestedIn as GenderOption[],
      minAgePref: myProfile.minAgePref,
      maxAgePref: myProfile.maxAgePref,
      city: myProfile.city,
      intent: myProfile.intent as IntentType,
      timeline: myProfile.timeline,
      movedForWork: myProfile.movedForWork,
      batchYear: myProfile.batchYear,
      interests: myProfile.interests,
      valuesVector: myProfile.valuesVector,
      emailDomain: myProfile.emailDomain,
      hiddenDomains: rulesByUser.get(user.id) ?? [],
      isPaused: myProfile.isPaused,
      isActive: true,
      lastActiveAt: myProfile.lastActiveAt,
    };

    const pool: CandidateForMatching[] = allProfiles
      .filter((row) => row.profile.userId !== user.id)
      .map((row) => ({
        id: row.profile.userId,
        age: row.profile.age,
        gender: row.profile.gender as GenderOption,
        interestedIn: row.profile.interestedIn as GenderOption[],
        minAgePref: row.profile.minAgePref,
        maxAgePref: row.profile.maxAgePref,
        city: row.profile.city,
        intent: row.profile.intent as IntentType,
        timeline: row.profile.timeline,
        movedForWork: row.profile.movedForWork,
        batchYear: row.profile.batchYear,
        interests: row.profile.interests,
        valuesVector: row.profile.valuesVector,
        emailDomain: row.profile.emailDomain,
        hiddenDomains: rulesByUser.get(row.profile.userId) ?? [],
        isPaused: row.profile.isPaused,
        isActive: row.isActive,
        lastActiveAt: row.profile.lastActiveAt,
        dailyExposureCount: exposureCounts.get(row.profile.userId) ?? 0,
        dailyExposureCap: cap,
        blockedOrHiddenPair: blockedIds.has(row.profile.userId),
        shownOrPassedLast30Days: seenIds.has(row.profile.userId),
      }));

    const picks = generateTodaysThree(member, pool, now);
    if (picks.length > 0) {
      await db
        .insert(dailyIntros)
        .values(
          picks.map((p) => ({
            userId: user.id,
            introDate: todayStr,
            candidateId: p.candidateId,
            score: String(p.score),
            isStretch: p.isStretch,
            reasons: p.reasons,
            status: "pending",
          }))
        )
        .onConflictDoNothing();

      existing = await db
        .select()
        .from(dailyIntros)
        .where(and(eq(dailyIntros.userId, user.id), eq(dailyIntros.introDate, todayStr)));
    }
  }

  if (existing.length > 0 && !isSilentPoll) {
    await track("intro_viewed", user.id, { count: existing.length });
  }

  const candidateIds = existing.map((i) => i.candidateId);
  const candidateProfiles =
    candidateIds.length > 0
      ? await db
          .select({
            profile: profiles,
            isDemo: users.isDemo,
          })
          .from(profiles)
          .innerJoin(users, eq(profiles.userId, users.id))
          .where(inArray(profiles.userId, candidateIds))
      : [];

  const profileMap = new Map(candidateProfiles.map((c) => [c.profile.userId, c]));

  const hydrated = existing.map((intro) => {
    const c = profileMap.get(intro.candidateId);
    return {
      id: intro.id,
      status: intro.status,
      isStretch: intro.isStretch,
      reasons: intro.reasons,
      candidate: c
        ? {
            id: c.profile.userId,
            firstName: c.profile.firstName,
            age: c.profile.age,
            city: c.profile.city,
            roleTitle: c.profile.roleTitle,
            intent: c.profile.intent,
            timeline: c.profile.timeline,
            prompts: c.profile.prompts,
            interests: c.profile.interests,
            avatarDataUri: generateAvatarDataUri(c.profile.avatarSeed),
            isDemo: c.isDemo,
          }
        : null,
    };
  });

  return NextResponse.json({
    needsOnboarding: false,
    isPaused: myProfile.isPaused,
    introDate: todayStr,
    intros: hydrated,
  });
});
