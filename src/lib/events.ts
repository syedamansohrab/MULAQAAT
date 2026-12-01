import { getDb } from "@/db";
import { events } from "@/db/schema";

export type TrackEventName =
  | "signup"
  | "onboarded"
  | "intro_viewed"
  | "interest_sent"
  | "mutual"
  | "first_reply"
  | "meet_planned"
  | "meet_reported";

/**
 * Emits an append-only product analytics event. Never store PII or message text.
 */
export async function track(
  name: TrackEventName,
  userId: string | null,
  meta?: Record<string, string | number | boolean>
): Promise<void> {
  try {
    const db = getDb();
    await db.insert(events).values({
      userId,
      name,
      meta: meta ?? {},
    });
  } catch {
    // Non-blocking analytics: never break user flow if event insert fails
  }
}
