import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { consents, privacyRules, profiles, users } from "@/db/schema";
import { withAuth } from "@/lib/authz";

export const GET = withAuth(async (_req, user) => {
  const db = getDb();
  const [u] = await db
    .select({ id: users.id, emailLower: users.emailLower, createdAt: users.createdAt })
    .from(users)
    .where(eq(users.id, user.id))
    .limit(1);
  const [profile] = await db.select().from(profiles).where(eq(profiles.userId, user.id)).limit(1);
  const userConsents = await db.select().from(consents).where(eq(consents.userId, user.id));
  const rules = await db.select().from(privacyRules).where(eq(privacyRules.userId, user.id));

  return NextResponse.json({
    exportedAt: new Date().toISOString(),
    account: u ?? null,
    profile: profile ?? null,
    consents: userConsents,
    privacyShields: rules.map((r) => r.hiddenDomain),
  });
});
