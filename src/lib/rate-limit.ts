import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { rateLimits } from "@/db/schema";

export async function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): Promise<{ allowed: boolean; remaining: number }> {
  const db = getDb();
  const now = new Date();
  const existing = await db
    .select()
    .from(rateLimits)
    .where(eq(rateLimits.key, key))
    .limit(1);

  if (existing.length === 0) {
    await db
      .insert(rateLimits)
      .values({ key, windowStart: now, count: 1 })
      .onConflictDoUpdate({
        target: rateLimits.key,
        set: { count: sql`${rateLimits.count} + 1` },
      });
    return { allowed: true, remaining: maxRequests - 1 };
  }

  const row = existing[0];
  if (now.getTime() - row.windowStart.getTime() > windowMs) {
    await db
      .update(rateLimits)
      .set({ windowStart: now, count: 1 })
      .where(eq(rateLimits.key, key));
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (row.count >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }

  await db
    .update(rateLimits)
    .set({ count: sql`${rateLimits.count} + 1` })
    .where(eq(rateLimits.key, key));

  return { allowed: true, remaining: maxRequests - row.count - 1 };
}
