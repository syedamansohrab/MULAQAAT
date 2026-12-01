import { describe, expect, it } from "vitest";
import {
  holdsActiveSlot,
  transitionConversation,
  type ConversationContext,
} from "@/domain/lifecycle";

const T0 = new Date("2026-12-01T10:00:00Z");
const hours = (h: number) => new Date(T0.getTime() + h * 60 * 60 * 1000);
const days = (d: number) => hours(d * 24);

function baseCtx(overrides: Partial<ConversationContext> = {}): ConversationContext {
  return {
    state: "ACTIVE",
    lastMessageAt: T0,
    createdAt: T0,
    restingAt: null,
    meetTime: null,
    checkinStartedAt: null,
    revivedCount: 0,
    ...overrides,
  };
}

describe("Conversation lifecycle state machine (FR-D2, FR-D3, FR-D4)", () => {
  it("transitions OPEN -> ACTIVE on first message", () => {
    const res = transitionConversation(
      baseCtx({ state: "OPEN", lastMessageAt: null }),
      { type: "MESSAGE_SENT", senderId: "u1" },
      hours(1)
    );
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.nextState).toBe("ACTIVE");
      expect(holdsActiveSlot(res.nextState)).toBe(true);
    }
  });

  it("nudges at 48h and rests at 72h, freeing the slot", () => {
    const nudge = transitionConversation(baseCtx(), { type: "TICK" }, hours(48));
    expect(nudge.ok).toBe(true);
    if (nudge.ok) {
      expect(nudge.nextState).toBe("NUDGED");
      expect(holdsActiveSlot(nudge.nextState)).toBe(true);
    }

    const rest = transitionConversation(
      baseCtx({ state: "NUDGED" }),
      { type: "TICK" },
      hours(72)
    );
    expect(rest.ok).toBe(true);
    if (rest.ok) {
      expect(rest.nextState).toBe("RESTING");
      expect(holdsActiveSlot(rest.nextState)).toBe(false);
    }
  });

  it("allows reviving from RESTING once, and rejects a second revive", () => {
    const rev1 = transitionConversation(
      baseCtx({ state: "RESTING", restingAt: hours(72) }),
      { type: "REVIVE", actorId: "u1" },
      hours(80)
    );
    expect(rev1.ok).toBe(true);
    if (rev1.ok) {
      expect(rev1.nextState).toBe("ACTIVE");
      expect(rev1.revivedCount).toBe(1);
    }

    const rev2 = transitionConversation(
      baseCtx({ state: "RESTING", restingAt: hours(160), revivedCount: 1 }),
      { type: "REVIVE", actorId: "u1" },
      hours(165)
    );
    expect(rev2.ok).toBe(false);
  });

  it("expires from RESTING after 7 days", () => {
    const res = transitionConversation(
      baseCtx({ state: "RESTING", restingAt: hours(72) }),
      { type: "TICK" },
      new Date(hours(72).getTime() + days(7).getTime() - T0.getTime())
    );
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.nextState).toBe("CLOSED_EXPIRED");
    }
  });

  it("rejects sending messages while RESTING or CLOSED_KIND", () => {
    const restingMsg = transitionConversation(
      baseCtx({ state: "RESTING" }),
      { type: "MESSAGE_SENT", senderId: "u1" },
      hours(75)
    );
    expect(restingMsg.ok).toBe(false);

    const closedMsg = transitionConversation(
      baseCtx({ state: "CLOSED_KIND" }),
      { type: "MESSAGE_SENT", senderId: "u1" },
      hours(5)
    );
    expect(closedMsg.ok).toBe(false);
  });

  it("handles MEET_PLANNED -> MEET_CHECKIN -> MET", () => {
    const meetAt = hours(24);
    const planned = transitionConversation(
      baseCtx(),
      { type: "MEET_AGREED", meetTime: meetAt },
      hours(2)
    );
    expect(planned.ok && planned.nextState).toBe("MEET_PLANNED");

    const checkin = transitionConversation(
      baseCtx({ state: "MEET_PLANNED", meetTime: meetAt }),
      { type: "TICK" },
      hours(25)
    );
    expect(checkin.ok && checkin.nextState).toBe("MEET_CHECKIN");

    const met = transitionConversation(
      baseCtx({ state: "MEET_CHECKIN", meetTime: meetAt, checkinStartedAt: hours(25) }),
      { type: "CHECKIN_SUBMITTED" },
      hours(26)
    );
    expect(met.ok && met.nextState).toBe("MET");
  });

  it("handles KIND_EXIT, BLOCKED, MEET_CANCELLED, and avatar generation", async () => {
    const { generateAvatarDataUri } = await import("@/domain/avatars");
    expect(generateAvatarDataUri("eval-a")).toContain("data:image/svg+xml");

    const exitRes = transitionConversation(
      baseCtx(),
      { type: "KIND_EXIT", actorId: "u1" },
      hours(3)
    );
    expect(exitRes.ok && exitRes.nextState).toBe("CLOSED_KIND");

    const cancelRes = transitionConversation(
      baseCtx({ state: "MEET_PLANNED", meetTime: hours(24) }),
      { type: "MEET_CANCELLED" },
      hours(5)
    );
    expect(cancelRes.ok && cancelRes.nextState).toBe("ACTIVE");

    const blockRes = transitionConversation(baseCtx(), { type: "BLOCKED" }, hours(4));
    expect(blockRes.ok && blockRes.nextState).toBe("CLOSED_BLOCKED");
  });
});
