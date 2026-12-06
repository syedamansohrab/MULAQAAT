import { eq, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { events, users } from "@/db/schema";
import { runSeed } from "@/db/seed";
import { SESSION_COOKIE_NAME } from "@/lib/auth";
import { isDemoMode } from "@/lib/clock";
import { CLOCK_OFFSET_COOKIE } from "@/lib/server-clock";

export async function POST() {
  if (!isDemoMode()) {
    return NextResponse.json({ error: "Demo mode is disabled" }, { status: 404 });
  }

  const db = getDb();

  // Delete all demo users (cascades to profiles, sessions, intros, conversations, messages, meet_plans, reports, etc.)
  await db.delete(users).where(eq(users.isDemo, true));
  await db.delete(events).where(sql`${events.meta}->>'demo' = 'true'`);

  await runSeed();

  // Clear any lingering demo time-travel offset or stale session cookie
  const cookieStore = await cookies();
  cookieStore.delete(CLOCK_OFFSET_COOKIE);
  cookieStore.delete(SESSION_COOKIE_NAME);

  return NextResponse.json({
    ok: true,
    message: "Demo data reset to fresh evaluator state.",
  });
}
