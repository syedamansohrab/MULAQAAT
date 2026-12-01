import { and, eq, inArray, or, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import {
  conversations,
  dailyIntros,
  entitlements,
  interests,
  messages,
} from "@/db/schema";
import { SLOT_HOLDING_STATES } from "@/domain/lifecycle";
import { withAuth } from "@/lib/authz";
import { track } from "@/lib/events";

const ActSchema = z.object({
  action: z.enum(["interested", "pass", "save"]),
  note: z.string().trim().max(300).optional(),
});

export const POST = withAuth<{ params: Promise<{ id: string }> }>(
  async (req, user, context) => {
    const { id } = await context.params;
    const parsed = ActSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const db = getDb();
    const [intro] = await db
      .select()
      .from(dailyIntros)
      .where(and(eq(dailyIntros.id, id), eq(dailyIntros.userId, user.id)))
      .limit(1);

    if (!intro) {
      return NextResponse.json({ error: "Introduction not found" }, { status: 404 });
    }

    const { action, note } = parsed.data;

    if (action === "pass") {
      await db
        .update(dailyIntros)
        .set({ status: "passed" })
        .where(eq(dailyIntros.id, intro.id));
      return NextResponse.json({ ok: true, status: "passed", mutual: false });
    }

    if (action === "save") {
      const savedCountRows = await db
        .select({ id: dailyIntros.id })
        .from(dailyIntros)
        .where(and(eq(dailyIntros.userId, user.id), eq(dailyIntros.status, "saved")));
      if (savedCountRows.length >= 2) {
        return NextResponse.json(
          { error: "You can save at most 2 introductions at a time." },
          { status: 400 }
        );
      }
      await db
        .update(dailyIntros)
        .set({
          status: "saved",
          savedExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        })
        .where(eq(dailyIntros.id, intro.id));
      return NextResponse.json({ ok: true, status: "saved", mutual: false });
    }

    // action === "interested"
    await db
      .update(dailyIntros)
      .set({ status: "interested" })
      .where(eq(dailyIntros.id, intro.id));

    await db
      .insert(interests)
      .values({
        fromUserId: user.id,
        toUserId: intro.candidateId,
        note: note ?? null,
      })
      .onConflictDoNothing();

    await track("interest_sent", user.id);

    // Check if candidate already expressed interest in us -> Mutual!
    const [reverse] = await db
      .select()
      .from(interests)
      .where(
        and(
          eq(interests.fromUserId, intro.candidateId),
          eq(interests.toUserId, user.id)
        )
      )
      .limit(1);

    if (!reverse) {
      return NextResponse.json({ ok: true, status: "interested", mutual: false });
    }

    // Mutual match! Enforce active slot cap inside a transaction locking both users in fixed order
    const [userLo, userHi] =
      user.id < intro.candidateId ? [user.id, intro.candidateId] : [intro.candidateId, user.id];

    const slotStates = Array.from(SLOT_HOLDING_STATES);

    const txResult = await db.transaction(async (tx) => {
      // Deadlock-free fixed lock order
      await tx.execute(
        sql`SELECT id FROM users WHERE id IN (${userLo}, ${userHi}) ORDER BY id ASC FOR UPDATE`
      );

      const existingConv = await tx
        .select({ id: conversations.id })
        .from(conversations)
        .where(and(eq(conversations.userLo, userLo), eq(conversations.userHi, userHi)))
        .limit(1);

      if (existingConv.length > 0) {
        return { created: false, conversationId: existingConv[0].id };
      }

      // Check my active slots
      const myEntitlement = await tx
        .select()
        .from(entitlements)
        .where(eq(entitlements.userId, user.id))
        .limit(1);
      const myMaxSlots =
        myEntitlement[0] && myEntitlement[0].expiresAt > new Date()
          ? myEntitlement[0].maxSlots
          : 3;

      const myActive = await tx
        .select({ id: conversations.id })
        .from(conversations)
        .where(
          and(
            or(eq(conversations.userLo, user.id), eq(conversations.userHi, user.id)),
            inArray(conversations.state, slotStates)
          )
        );

      if (myActive.length >= myMaxSlots) {
        return { error: "SLOT_CAP_REACHED" as const };
      }

      const [conv] = await tx
        .insert(conversations)
        .values({
          userLo,
          userHi,
          state: "OPEN",
        })
        .returning({ id: conversations.id });

      if (reverse.note) {
        await tx
          .insert(messages)
          .values({
            conversationId: conv.id,
            senderId: intro.candidateId,
            clientMsgId: `opening-note-${reverse.id}`,
            body: reverse.note,
            isDemoPersona: false,
            scamFlags: [],
          })
          .onConflictDoNothing();
      }

      if (note) {
        await tx
          .insert(messages)
          .values({
            conversationId: conv.id,
            senderId: user.id,
            clientMsgId: `opening-note-${user.id}-${intro.id}`,
            body: note,
            isDemoPersona: false,
            scamFlags: [],
          })
          .onConflictDoNothing();
      }

      return { created: true, conversationId: conv.id };
    });

    if ("error" in txResult && txResult.error === "SLOT_CAP_REACHED") {
      return NextResponse.json(
        {
          error:
            "You have reached your active conversation limit. Close or rest an existing chat to open a new one.",
        },
        { status: 409 }
      );
    }

    if (txResult.created) {
      await track("mutual", user.id);
    }

    return NextResponse.json({
      ok: true,
      status: "interested",
      mutual: true,
      conversationId: txResult.conversationId,
    });
  }
);
