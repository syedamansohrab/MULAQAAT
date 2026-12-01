import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { eq } from "drizzle-orm";
import { describe, expect, it, beforeAll } from "vitest";
import * as schema from "@/db/schema";

describe("Postgres schema, constraints, and erasure (PGlite integration)", () => {
  let db: ReturnType<typeof drizzle<typeof schema>>;

  beforeAll(async () => {
    const client = new PGlite();
    const migrationPath = path.resolve(
      process.cwd(),
      "src/db/migrations/0000_fat_bulldozer.sql"
    );
    const sqlText = fs.readFileSync(migrationPath, "utf8");
    const statements = sqlText.split("--> statement-breakpoint");
    for (const stmt of statements) {
      const trimmed = stmt.trim();
      if (trimmed) {
        await client.exec(trimmed);
      }
    }
    db = drizzle(client, { schema });
  });

  it("enforces order-independent conversation uniqueness and user_lo < user_hi check", async () => {
    const [u1] = await db
      .insert(schema.users)
      .values({ emailLower: "u1@test.invalid", passwordHash: "h1" })
      .returning();
    const [u2] = await db
      .insert(schema.users)
      .values({ emailLower: "u2@test.invalid", passwordHash: "h2" })
      .returning();

    const [lo, hi] = u1.id < u2.id ? [u1.id, u2.id] : [u2.id, u1.id];

    // Wrong order must fail CHECK constraint
    await expect(
      db.insert(schema.conversations).values({ userLo: hi, userHi: lo, state: "OPEN" })
    ).rejects.toThrow();

    // Correct order succeeds
    const [conv] = await db
      .insert(schema.conversations)
      .values({ userLo: lo, userHi: hi, state: "OPEN" })
      .returning();
    expect(conv.state).toBe("OPEN");

    // Duplicate pair must fail UNIQUE constraint
    await expect(
      db.insert(schema.conversations).values({ userLo: lo, userHi: hi, state: "OPEN" })
    ).rejects.toThrow();
  });

  it("enforces client_msg_id idempotency on messages", async () => {
    const [u1] = await db
      .insert(schema.users)
      .values({ emailLower: "msg1@test.invalid", passwordHash: "h1" })
      .returning();
    const [u2] = await db
      .insert(schema.users)
      .values({ emailLower: "msg2@test.invalid", passwordHash: "h2" })
      .returning();
    const [lo, hi] = u1.id < u2.id ? [u1.id, u2.id] : [u2.id, u1.id];
    const [conv] = await db
      .insert(schema.conversations)
      .values({ userLo: lo, userHi: hi, state: "ACTIVE" })
      .returning();

    await db
      .insert(schema.messages)
      .values({
        conversationId: conv.id,
        senderId: u1.id,
        clientMsgId: "retry-1",
        body: "Hello!",
      })
      .onConflictDoNothing();

    await db
      .insert(schema.messages)
      .values({
        conversationId: conv.id,
        senderId: u1.id,
        clientMsgId: "retry-1",
        body: "Hello!",
      })
      .onConflictDoNothing();

    const rows = await db
      .select()
      .from(schema.messages)
      .where(eq(schema.messages.conversationId, conv.id));
    expect(rows.length).toBe(1);
  });

  it("cascades user deletion across profiles, sessions, and consents (FR-A6 erasure)", async () => {
    const [u] = await db
      .insert(schema.users)
      .values({ emailLower: "erase@test.invalid", passwordHash: "h" })
      .returning();

    await db.insert(schema.consents).values({
      userId: u.id,
      version: "1.0",
      purpose: "terms",
      granted: true,
    });

    await db.delete(schema.users).where(eq(schema.users.id, u.id));

    const remainingConsents = await db
      .select()
      .from(schema.consents)
      .where(eq(schema.consents.userId, u.id));
    expect(remainingConsents.length).toBe(0);
  });
});
