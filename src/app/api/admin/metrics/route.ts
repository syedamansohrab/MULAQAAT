import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { events } from "@/db/schema";
import { withRole } from "@/lib/authz";

export const GET = withRole("moderator", async () => {
  const db = getDb();
  const rows = await db
    .select({
      name: events.name,
      count: sql<number>`count(distinct ${events.userId})::int`,
    })
    .from(events)
    .groupBy(events.name);

  const counts: Record<string, number> = {};
  for (const r of rows) {
    counts[r.name] = r.count;
  }

  const mutualCount = counts["mutual"] ?? 0;
  const meetPlannedCount = counts["meet_planned"] ?? 0;
  const meetThroughRate =
    mutualCount > 0 ? Number(((meetPlannedCount / mutualCount) * 100).toFixed(1)) : 0;

  return NextResponse.json({
    funnel: {
      signup: counts["signup"] ?? 0,
      onboarded: counts["onboarded"] ?? 0,
      intro_viewed: counts["intro_viewed"] ?? 0,
      interest_sent: counts["interest_sent"] ?? 0,
      mutual: mutualCount,
      first_reply: counts["first_reply"] ?? 0,
      meet_planned: meetPlannedCount,
      meet_reported: counts["meet_reported"] ?? 0,
    },
    meetThroughRatePercent: meetThroughRate,
  });
});
