import { eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { events, users } from "@/db/schema";
import { runSeed } from "@/db/seed";
import { isDemoMode } from "@/lib/clock";

export async function POST() {
  if (!isDemoMode()) {
    return NextResponse.json({ error: "Demo mode is disabled" }, { status: 404 });
  }

  const db = getDb();

  // Delete all demo users (cascades to profiles, sessions, intros, conversations, messages, meet_plans, reports, etc.)
  await db.delete(users).where(eq(users.isDemo, true));
  await db.delete(events).where(sql`${events.meta}->>'demo' = 'true'`);

  await runSeed();

  return NextResponse.json({
    ok: true,
    message: "Demo data reset to fresh evaluator state.",
  });
}
