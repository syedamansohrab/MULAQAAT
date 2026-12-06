import bcrypt from "bcryptjs";
import { eq, inArray } from "drizzle-orm";
import { getDb } from "./index";
import {
  consents,
  conversations,
  dailyIntros,
  events,
  interests,
  messages,
  privacyRules,
  profiles,
  reports,
  users,
} from "./schema";
import { getIstDateString } from "../lib/clock";

const DEMO_PASSWORD = process.env.DEMO_PASSWORD || "MulaqaatDemo2026!";

const FIRST_NAMES_WOMEN = [
  "Ananya", "Meera", "Kavya", "Divya", "Shruti", "Neha", "Riya", "Pooja",
  "Aishwarya", "Tanvi", "Nandini", "Sneha", "Aditi", "Priya",
];
const FIRST_NAMES_MEN = [
  "Kabir", "Arjun", "Vikram", "Siddharth", "Karan", "Aditya", "Nikhil",
  "Pranav", "Rahul", "Varun", "Akash", "Rohan", "Harsh", "Kunal",
];
const CITIES = ["Bengaluru", "Pune", "Hyderabad", "Chennai", "NCR"];
const ROLES = [
  "Backend Engineer",
  "Product Analyst",
  "QA Lead",
  "Frontend Developer",
  "Data Engineer",
  "UX Designer",
];
const INTENTS = ["long_term", "serious_dating", "getting_to_know", "friends_first"];
const INTEREST_SETS = [
  ["Filter Coffee", "Books", "Hiking"],
  ["Indie Music", "Cooking", "Board Games"],
  ["Running", "Cinema", "Travel"],
  ["Podcasts", "Cycling", "Photography"],
];

export async function runSeed() {
  const db = getDb();
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const today = getIstDateString(new Date());

  async function upsertDemoUser(
    email: string,
    role: "member" | "moderator",
    profileData: {
      firstName: string;
      age: number;
      gender: string;
      interestedIn: string[];
      city: string;
      roleTitle: string;
      intent: string;
      valuesVector: number[];
      emailDomain: string;
      interests: string[];
      avatarSeed: string;
    }
  ): Promise<string> {
    const emailLower = email.toLowerCase();
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.emailLower, emailLower))
      .limit(1);

    let userId: string;
    if (existing.length > 0) {
      userId = existing[0].id;
    } else {
      const [inserted] = await db
        .insert(users)
        .values({
          emailLower,
          passwordHash,
          role,
          isDemo: true,
          isActive: true,
        })
        .returning({ id: users.id });
      userId = inserted.id;

      await db.insert(consents).values([
        { userId, version: "1.0", purpose: "terms_and_privacy", granted: true },
        { userId, version: "1.0", purpose: "profile_matching", granted: true },
      ]);
    }

    await db
      .insert(profiles)
      .values({
        userId,
        firstName: profileData.firstName,
        age: profileData.age,
        gender: profileData.gender,
        interestedIn: profileData.interestedIn,
        minAgePref: 22,
        maxAgePref: 34,
        city: profileData.city,
        roleTitle: profileData.roleTitle,
        intent: profileData.intent,
        timeline: "6-12 months",
        movedForWork: true,
        batchYear: 2022,
        prompts: [
          {
            prompt: "A Sunday well spent looks like",
            answer: "Slow filter coffee, a long walk in Cubbon Park, and cooking dinner.",
          },
          {
            prompt: "What I value most in a first conversation",
            answer: "Curiosity, honesty about intent, and no pressure to perform.",
          },
          {
            prompt: "One thing moving cities taught me",
            answer: "Good company matters far more than a fancy apartment.",
          },
        ],
        interests: profileData.interests,
        valuesVector: profileData.valuesVector,
        avatarSeed: profileData.avatarSeed,
        emailDomain: profileData.emailDomain,
        isPaused: false,
        letMeMessageFirst: false,
        onboardedAt: new Date(),
        lastActiveAt: new Date(),
      })
      .onConflictDoNothing();

    return userId;
  }

  // 1. Evaluator A (woman in Bengaluru)
  const evalAId = await upsertDemoUser("eval.a@demo.invalid", "member", {
    firstName: "Ananya (Demo)",
    age: 26,
    gender: "woman",
    interestedIn: ["man"],
    city: "Bengaluru",
    roleTitle: "Backend Engineer",
    intent: "serious_dating",
    valuesVector: [1, 1, 0, -1, 1, 2, 0, 1],
    emailDomain: "acme-tech.in",
    interests: ["Filter Coffee", "Books", "Hiking"],
    avatarSeed: "eval-a-ananya",
  });

  // 2. Evaluator B (man in Bengaluru)
  const evalBId = await upsertDemoUser("eval.b@demo.invalid", "member", {
    firstName: "Rohit (Demo)",
    age: 28,
    gender: "man",
    interestedIn: ["woman"],
    city: "Bengaluru",
    roleTitle: "QA Lead",
    intent: "serious_dating",
    valuesVector: [1, 1, 0, -1, 1, 1, 0, 1],
    emailDomain: "cloudworks.in",
    interests: ["Filter Coffee", "Books", "Running"],
    avatarSeed: "eval-b-rohit",
  });

  // 3. Moderator
  await upsertDemoUser("mod@demo.invalid", "moderator", {
    firstName: "Meera (Mod)",
    age: 29,
    gender: "woman",
    interestedIn: ["man"],
    city: "Bengaluru",
    roleTitle: "Trust & Safety Lead",
    intent: "serious_dating",
    valuesVector: [1, 0, 1, 0, 1, 1, 1, 0],
    emailDomain: "mulaqaat.app",
    interests: ["Books", "Cinema"],
    avatarSeed: "mod-meera",
  });

  // Privacy shield for Eval A (hides own company domain)
  await db
    .insert(privacyRules)
    .values({ userId: evalAId, hiddenDomain: "acme-tech.in" })
    .onConflictDoNothing();

  // 4. 27 additional demo profiles (batched for fast serverless reset)
  const demoSpecs = Array.from({ length: 27 }, (_, i) => {
    const isWoman = i < 13;
    const name = isWoman
      ? FIRST_NAMES_WOMEN[i % FIRST_NAMES_WOMEN.length]
      : FIRST_NAMES_MEN[i % FIRST_NAMES_MEN.length];
    return {
      emailLower: `demo.${i + 1}@demo.invalid`,
      firstName: `${name} (Demo)`,
      age: 24 + (i % 6),
      gender: isWoman ? "woman" : "man",
      interestedIn: isWoman ? ["man"] : ["woman"],
      city: i < 22 ? "Bengaluru" : CITIES[i % CITIES.length],
      roleTitle: ROLES[i % ROLES.length],
      intent: i < 15 ? "serious_dating" : INTENTS[i % INTENTS.length],
      valuesVector: Array.from({ length: 8 }, (_, k) => ((i + k) % 5) - 2),
      emailDomain: `company${i % 6}.in`,
      interests: INTEREST_SETS[i % INTEREST_SETS.length],
      avatarSeed: `demo-profile-${i + 1}`,
    };
  });

  await db
    .insert(users)
    .values(
      demoSpecs.map((s) => ({
        emailLower: s.emailLower,
        passwordHash,
        role: "member" as const,
        isDemo: true,
        isActive: true,
      }))
    )
    .onConflictDoNothing();

  const demoUserRows = await db
    .select({ id: users.id, emailLower: users.emailLower })
    .from(users)
    .where(
      inArray(
        users.emailLower,
        demoSpecs.map((s) => s.emailLower)
      )
    );
  const idByEmail = new Map(demoUserRows.map((u) => [u.emailLower, u.id]));
  const createdCandidates = demoSpecs
    .map((s) => idByEmail.get(s.emailLower))
    .filter((id): id is string => Boolean(id));

  if (createdCandidates.length > 0) {
    await db
      .insert(consents)
      .values(
        createdCandidates.flatMap((userId) => [
          { userId, version: "1.0", purpose: "terms_and_privacy", granted: true },
          { userId, version: "1.0", purpose: "profile_matching", granted: true },
        ])
      )
      .onConflictDoNothing();

    await db
      .insert(profiles)
      .values(
        demoSpecs.flatMap((s) => {
          const userId = idByEmail.get(s.emailLower);
          if (!userId) return [];
          return [
            {
              userId,
              firstName: s.firstName,
              age: s.age,
              gender: s.gender,
              interestedIn: s.interestedIn,
              minAgePref: 22,
              maxAgePref: 34,
              city: s.city,
              roleTitle: s.roleTitle,
              intent: s.intent,
              timeline: "6-12 months",
              movedForWork: true,
              batchYear: 2022,
              prompts: [
                {
                  prompt: "A Sunday well spent looks like",
                  answer: "Slow filter coffee, a long walk in Cubbon Park, and cooking dinner.",
                },
                {
                  prompt: "What I value most in a first conversation",
                  answer: "Curiosity, honesty about intent, and no pressure to perform.",
                },
                {
                  prompt: "One thing moving cities taught me",
                  answer: "Good company matters far more than a fancy apartment.",
                },
              ],
              interests: s.interests,
              valuesVector: s.valuesVector,
              avatarSeed: s.avatarSeed,
              emailDomain: s.emailDomain,
              isPaused: false,
              letMeMessageFirst: false,
              onboardedAt: new Date(),
              lastActiveAt: new Date(),
            },
          ];
        })
      )
      .onConflictDoNothing();
  }

  // 5. Pre-seed Evaluator B's interest in Evaluator A so Evaluator A gets an instant mutual!
  await db
    .insert(interests)
    .values({
      fromUserId: evalBId,
      toUserId: evalAId,
      note: "Saw you love filter coffee and Cubbon Park walks too!",
    })
    .onConflictDoNothing();

  // 6. Pre-seed Today's Three for Evaluator A (including Evaluator B)
  await db
    .insert(dailyIntros)
    .values([
      {
        userId: evalAId,
        introDate: today,
        candidateId: evalBId,
        score: "0.91",
        isStretch: false,
        reasons: [
          "You're both dating seriously.",
          "Strong overlap on how you approach work, weekends, and relationships.",
          "You both moved to Bengaluru for work.",
        ],
        status: "pending",
      },
      {
        userId: evalAId,
        introDate: today,
        candidateId: createdCandidates[14],
        score: "0.84",
        isStretch: false,
        reasons: [
          "You're both dating seriously.",
          "Shared interest in Books & Filter Coffee.",
        ],
        status: "pending",
      },
      {
        userId: evalAId,
        introDate: today,
        candidateId: createdCandidates[18],
        score: "0.72",
        isStretch: true,
        reasons: [
          "Your dating timelines and intentions align well.",
          "You're both based in Bengaluru.",
        ],
        status: "pending",
      },
    ])
    .onConflictDoNothing();

  // 7. Pre-seed one active conversation for Evaluator A with a demo persona
  const personaId = createdCandidates[15];
  const [userLo, userHi] = evalAId < personaId ? [evalAId, personaId] : [personaId, evalAId];
  const existingConv = await db
    .select({ id: conversations.id })
    .from(conversations)
    .where(eq(conversations.userLo, userLo))
    .limit(1);

  if (existingConv.length === 0) {
    const [conv] = await db
      .insert(conversations)
      .values({
        userLo,
        userHi,
        state: "ACTIVE",
        lastMessageAt: new Date(),
        lastSenderId: personaId,
      })
      .onConflictDoNothing()
      .returning({ id: conversations.id });

    if (conv) {
      await db
        .insert(messages)
        .values({
          conversationId: conv.id,
          senderId: personaId,
          clientMsgId: "seed-msg-1",
          body: "[Demo persona] Hey Ananya! Really liked your note about Sunday filter coffee. How has Bengaluru been treating you?",
          isDemoPersona: true,
          scamFlags: [],
        })
        .onConflictDoNothing();
    }
  }

  // 8. Seed realistic descending funnel events & 1 open moderation report for Admin dashboard
  const allDemoIds = [evalAId, evalBId, ...createdCandidates];
  const existingDemoEvents = await db
    .select({ id: events.id })
    .from(events)
    .limit(1);

  if (existingDemoEvents.length === 0) {
    const stageCounts: Array<[string, number]> = [
      ["signup", Math.min(29, allDemoIds.length)],
      ["onboarded", Math.min(26, allDemoIds.length)],
      ["intro_viewed", Math.min(22, allDemoIds.length)],
      ["interest_sent", Math.min(16, allDemoIds.length)],
      ["mutual", Math.min(10, allDemoIds.length)],
      ["first_reply", Math.min(8, allDemoIds.length)],
      ["meet_planned", Math.min(4, allDemoIds.length)],
      ["meet_reported", Math.min(2, allDemoIds.length)],
    ];

    const funnelRows = stageCounts.flatMap(([name, count]) =>
      allDemoIds.slice(0, count).map((uid) => ({
        userId: uid,
        name,
        meta: { demo: true },
      }))
    );
    await db.insert(events).values(funnelRows);
  }

  const openReports = await db
    .select({ id: reports.id })
    .from(reports)
    .where(eq(reports.status, "open"))
    .limit(1);

  if (openReports.length === 0 && createdCandidates.length > 20) {
    await db.insert(reports).values({
      reporterId: evalAId,
      reportedUserId: createdCandidates[20],
      reason: "Suspicious off-platform push",
      details: "Sample seeded moderation ticket for evaluator review.",
      contextSnapshot: { messagePreview: "[Demo] Message me on Telegram urgently for crypto returns" },
      status: "open",
    });
  }
}

if (require.main === module) {
  runSeed()
    .then(() => {
      console.log("Seed completed successfully.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}
