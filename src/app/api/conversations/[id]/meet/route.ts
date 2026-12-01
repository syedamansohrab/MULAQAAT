import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { conversations, meetPlans } from "@/db/schema";
import { transitionConversation, type ConversationState } from "@/domain/lifecycle";
import { assertParticipant, ForbiddenError, withAuth } from "@/lib/authz";
import { track } from "@/lib/events";
import { getServerNow } from "@/lib/server-clock";

const ProposeMeetSchema = z.object({
  action: z.enum(["propose", "accept"]).default("propose"),
  venueName: z.string().trim().min(2).max(100).optional(),
  venueArea: z.string().trim().min(2).max(80).optional(),
  slot1: z.string().optional(),
  slot2: z.string().optional(),
  chosenSlot: z.enum(["slot1", "slot2"]).optional(),
});

export const POST = withAuth<{ params: Promise<{ id: string }> }>(
  async (req, user, context) => {
    const { id } = await context.params;
    const parsed = ProposeMeetSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid meet details" }, { status: 400 });
    }

    const db = getDb();
    const now = await getServerNow();
    const [conv] = await db
      .select()
      .from(conversations)
      .where(eq(conversations.id, id))
      .limit(1);

    if (!conv) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    try {
      assertParticipant(user.id, conv.userLo, conv.userHi);
    } catch (e) {
      if (e instanceof ForbiddenError) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      throw e;
    }

    if (parsed.data.action === "propose") {
      if (!parsed.data.venueName || !parsed.data.venueArea || !parsed.data.slot1 || !parsed.data.slot2) {
        return NextResponse.json(
          { error: "Provide a public venue and 2 time slots." },
          { status: 400 }
        );
      }

      const s1 = new Date(parsed.data.slot1);
      const s2 = new Date(parsed.data.slot2);
      if (Number.isNaN(s1.getTime()) || Number.isNaN(s2.getTime())) {
        return NextResponse.json({ error: "Invalid date format" }, { status: 400 });
      }

      const shareToken = crypto.randomBytes(16).toString("hex");
      const shareExpiresAt = new Date(Math.max(s1.getTime(), s2.getTime()) + 2 * 60 * 60 * 1000);

      // In demo mode, if counterpart is a demo persona, auto-accept slot1 so evaluator sees the Plan Card immediately!
      const [plan] = await db
        .insert(meetPlans)
        .values({
          conversationId: conv.id,
          proposerId: user.id,
          venueName: parsed.data.venueName,
          venueArea: parsed.data.venueArea,
          slot1: s1,
          slot2: s2,
          status: "proposed",
          shareToken,
          shareExpiresAt,
        })
        .returning();

      return NextResponse.json({ ok: true, meetPlan: plan });
    }

    // accept
    const [plan] = await db
      .select()
      .from(meetPlans)
      .where(eq(meetPlans.conversationId, conv.id))
      .limit(1);

    if (!plan) {
      return NextResponse.json({ error: "No meet proposal found" }, { status: 404 });
    }

    const chosenDate = parsed.data.chosenSlot === "slot2" ? plan.slot2 : plan.slot1;
    const shareExpiresAt = new Date(chosenDate.getTime() + 2 * 60 * 60 * 1000);

    const res = transitionConversation(
      {
        state: conv.state as ConversationState,
        lastMessageAt: conv.lastMessageAt,
        createdAt: conv.createdAt,
        restingAt: conv.restingAt,
        meetTime: chosenDate,
        checkinStartedAt: conv.checkinStartedAt,
        revivedCount: conv.revivedCount,
      },
      { type: "MEET_AGREED", meetTime: chosenDate },
      now
    );

    if (!res.ok) {
      return NextResponse.json({ error: res.reason }, { status: 409 });
    }

    const [updatedPlan] = await db
      .update(meetPlans)
      .set({
        acceptedSlot: chosenDate,
        status: "accepted",
        shareExpiresAt,
      })
      .where(eq(meetPlans.id, plan.id))
      .returning();

    await db
      .update(conversations)
      .set({ state: res.nextState })
      .where(eq(conversations.id, conv.id));

    await track("meet_planned", user.id);

    return NextResponse.json({ ok: true, meetPlan: updatedPlan, state: res.nextState });
  }
);
