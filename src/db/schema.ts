import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  emailLower: text("email_lower").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("member"), // 'member' | 'moderator'
  isDemo: boolean("is_demo").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  deletionRequestedAt: timestamp("deletion_requested_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  tokenHash: text("token_hash").notNull().unique(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const otpTokens = pgTable("otp_tokens", {
  id: uuid("id").defaultRandom().primaryKey(),
  emailLower: text("email_lower").notNull(),
  codeHash: text("code_hash").notNull(),
  attempts: integer("attempts").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const consents = pgTable("consents", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  version: text("version").notNull(),
  purpose: text("purpose").notNull(),
  granted: boolean("granted").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  withdrawnAt: timestamp("withdrawn_at", { withTimezone: true }),
});

export const profiles = pgTable("profiles", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  firstName: text("first_name").notNull(),
  age: integer("age").notNull(),
  gender: text("gender").notNull(),
  interestedIn: jsonb("interested_in").$type<string[]>().notNull(),
  minAgePref: integer("min_age_pref").notNull().default(22),
  maxAgePref: integer("max_age_pref").notNull().default(34),
  city: text("city").notNull(),
  roleTitle: text("role_title").notNull(),
  intent: text("intent").notNull(),
  timeline: text("timeline").notNull().default("6-12 months"),
  movedForWork: boolean("moved_for_work").notNull().default(true),
  batchYear: integer("batch_year"),
  prompts: jsonb("prompts").$type<{ prompt: string; answer: string }[]>().notNull(),
  interests: jsonb("interests").$type<string[]>().notNull(),
  valuesVector: jsonb("values_vector").$type<number[]>().notNull(),
  avatarSeed: text("avatar_seed").notNull(),
  emailDomain: text("email_domain").notNull(),
  isPaused: boolean("is_paused").notNull().default(false),
  letMeMessageFirst: boolean("let_me_message_first").notNull().default(false),
  onboardedAt: timestamp("onboarded_at", { withTimezone: true }),
  lastActiveAt: timestamp("last_active_at", { withTimezone: true }).defaultNow().notNull(),
});

export const privacyRules = pgTable("privacy_rules", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  hiddenDomain: text("hidden_domain").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const dailyIntros = pgTable(
  "daily_intros",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    introDate: text("intro_date").notNull(), // YYYY-MM-DD (IST)
    candidateId: uuid("candidate_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    score: text("score").notNull(),
    isStretch: boolean("is_stretch").notNull().default(false),
    reasons: jsonb("reasons").$type<string[]>().notNull(),
    status: text("status").notNull().default("pending"), // pending | interested | passed | saved
    savedExpiresAt: timestamp("saved_expires_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("daily_intros_unique").on(t.userId, t.introDate, t.candidateId),
  ]
);

export const interests = pgTable(
  "interests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    fromUserId: uuid("from_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    toUserId: uuid("to_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("interests_pair_unique").on(t.fromUserId, t.toUserId)]
);

export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userLo: uuid("user_lo")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    userHi: uuid("user_hi")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    state: text("state").notNull().default("OPEN"),
    lastMessageAt: timestamp("last_message_at", { withTimezone: true }),
    lastSenderId: uuid("last_sender_id"),
    restingAt: timestamp("resting_at", { withTimezone: true }),
    checkinStartedAt: timestamp("checkin_started_at", { withTimezone: true }),
    revivedCount: integer("revived_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("conversations_pair_unique").on(t.userLo, t.userHi),
    check("conversations_user_order", sql`${t.userLo} < ${t.userHi}`),
  ]
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    senderId: uuid("sender_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    clientMsgId: text("client_msg_id").notNull(),
    body: text("body").notNull(),
    isDemoPersona: boolean("is_demo_persona").notNull().default(false),
    scamFlags: jsonb("scam_flags").$type<string[]>().notNull().default([]),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("messages_client_id_unique").on(t.conversationId, t.clientMsgId)]
);

export const meetPlans = pgTable("meet_plans", {
  id: uuid("id").defaultRandom().primaryKey(),
  conversationId: uuid("conversation_id")
    .notNull()
    .references(() => conversations.id, { onDelete: "cascade" }),
  proposerId: uuid("proposer_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  venueName: text("venue_name").notNull(),
  venueArea: text("venue_area").notNull(),
  slot1: timestamp("slot1", { withTimezone: true }).notNull(),
  slot2: timestamp("slot2", { withTimezone: true }).notNull(),
  acceptedSlot: timestamp("accepted_slot", { withTimezone: true }),
  status: text("status").notNull().default("proposed"), // proposed | accepted | cancelled
  shareToken: text("share_token").notNull().unique(),
  shareExpiresAt: timestamp("share_expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const meetFeedback = pgTable("meet_feedback", {
  id: uuid("id").defaultRandom().primaryKey(),
  meetPlanId: uuid("meet_plan_id")
    .notNull()
    .references(() => meetPlans.id, { onDelete: "cascade" }),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  feltSafe: boolean("felt_safe").notNull(),
  wouldMeetAgain: boolean("would_meet_again").notNull(),
  matchedProfile: boolean("matched_profile").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const reports = pgTable("reports", {
  id: uuid("id").defaultRandom().primaryKey(),
  reporterId: uuid("reporter_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  reportedUserId: uuid("reported_user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  conversationId: uuid("conversation_id"),
  reason: text("reason").notNull(),
  details: text("details"),
  contextSnapshot: jsonb("context_snapshot"),
  status: text("status").notNull().default("open"), // open | resolved | dismissed
  resolvedBy: uuid("resolved_by"),
  resolutionNote: text("resolution_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
});

export const blocks = pgTable(
  "blocks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    blockerId: uuid("blocker_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    blockedId: uuid("blocked_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("blocks_pair_unique").on(t.blockerId, t.blockedId)]
);

export const entitlements = pgTable("entitlements", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tier: text("tier").notNull(), // plus_30d
  maxSlots: integer("max_slots").notNull().default(6),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const payments = pgTable("payments", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  providerOrderId: text("provider_order_id").notNull().unique(),
  providerPaymentId: text("provider_payment_id"),
  amountInr: integer("amount_inr").notNull(),
  status: text("status").notNull().default("created"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const events = pgTable("events", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id"),
  name: text("name").notNull(),
  meta: jsonb("meta"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
  count: integer("count").notNull().default(1),
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  actorId: uuid("actor_id").notNull(),
  action: text("action").notNull(),
  targetId: text("target_id").notNull(),
  details: jsonb("details"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
