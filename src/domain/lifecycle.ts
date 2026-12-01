/**
 * Pure anti-ghosting conversation lifecycle state machine.
 * Time is always injected via `now` so tests and demo time-travel are deterministic.
 */

export type ConversationState =
  | "OPEN"
  | "ACTIVE"
  | "NUDGED"
  | "RESTING"
  | "MEET_PLANNED"
  | "MEET_CHECKIN"
  | "MET"
  | "CLOSED_KIND"
  | "CLOSED_EXPIRED"
  | "CLOSED_BLOCKED";

export const TERMINAL_STATES: ReadonlySet<ConversationState> = new Set([
  "CLOSED_KIND",
  "CLOSED_EXPIRED",
  "CLOSED_BLOCKED",
]);

/**
 * RESTING and terminal states do NOT hold an active slot so silence never traps a user.
 */
export const SLOT_HOLDING_STATES: ReadonlySet<ConversationState> = new Set([
  "OPEN",
  "ACTIVE",
  "NUDGED",
  "MEET_PLANNED",
  "MEET_CHECKIN",
]);

export function holdsActiveSlot(state: ConversationState): boolean {
  return SLOT_HOLDING_STATES.has(state);
}

export interface ConversationContext {
  state: ConversationState;
  lastMessageAt: Date | null;
  createdAt: Date;
  restingAt: Date | null;
  meetTime: Date | null;
  checkinStartedAt: Date | null;
  revivedCount: number;
}

export type LifecycleEvent =
  | { type: "MESSAGE_SENT"; senderId: string }
  | { type: "TICK" }
  | { type: "KIND_EXIT"; actorId: string }
  | { type: "REVIVE"; actorId: string }
  | { type: "MEET_AGREED"; meetTime: Date }
  | { type: "MEET_CANCELLED" }
  | { type: "CHECKIN_SUBMITTED" }
  | { type: "BLOCKED" };

export type TransitionResult =
  | {
      ok: true;
      nextState: ConversationState;
      changed: boolean;
      effects: string[];
      revivedCount: number;
      restingAt: Date | null;
      checkinStartedAt: Date | null;
    }
  | {
      ok: false;
      reason: string;
    };

const HOURS_48_MS = 48 * 60 * 60 * 1000;
const HOURS_72_MS = 72 * 60 * 60 * 1000;
const DAYS_7_MS = 7 * 24 * 60 * 60 * 1000;

export function transitionConversation(
  ctx: ConversationContext,
  event: LifecycleEvent,
  now: Date
): TransitionResult {
  if (event.type === "BLOCKED") {
    if (ctx.state === "CLOSED_BLOCKED") {
      return {
        ok: true,
        nextState: "CLOSED_BLOCKED",
        changed: false,
        effects: [],
        revivedCount: ctx.revivedCount,
        restingAt: ctx.restingAt,
        checkinStartedAt: ctx.checkinStartedAt,
      };
    }
    return {
      ok: true,
      nextState: "CLOSED_BLOCKED",
      changed: true,
      effects: ["slot_freed"],
      revivedCount: ctx.revivedCount,
      restingAt: ctx.restingAt,
      checkinStartedAt: ctx.checkinStartedAt,
    };
  }

  if (TERMINAL_STATES.has(ctx.state)) {
    if (event.type === "TICK") {
      return {
        ok: true,
        nextState: ctx.state,
        changed: false,
        effects: [],
        revivedCount: ctx.revivedCount,
        restingAt: ctx.restingAt,
        checkinStartedAt: ctx.checkinStartedAt,
      };
    }
    return { ok: false, reason: `Cannot apply ${event.type} in terminal state ${ctx.state}` };
  }

  switch (event.type) {
    case "KIND_EXIT": {
      return {
        ok: true,
        nextState: "CLOSED_KIND",
        changed: true,
        effects: ["kind_exit_sent", "slot_freed"],
        revivedCount: ctx.revivedCount,
        restingAt: ctx.restingAt,
        checkinStartedAt: ctx.checkinStartedAt,
      };
    }

    case "MESSAGE_SENT": {
      if (ctx.state === "RESTING") {
        return { ok: false, reason: "Conversation is resting; revive it before sending messages" };
      }
      const nextState =
        ctx.state === "OPEN" || ctx.state === "NUDGED" ? "ACTIVE" : ctx.state;
      return {
        ok: true,
        nextState,
        changed: nextState !== ctx.state,
        effects: nextState !== ctx.state ? ["conversation_activated"] : [],
        revivedCount: ctx.revivedCount,
        restingAt: ctx.restingAt,
        checkinStartedAt: ctx.checkinStartedAt,
      };
    }

    case "REVIVE": {
      if (ctx.state !== "RESTING") {
        return { ok: false, reason: "Only resting conversations can be revived" };
      }
      if (ctx.revivedCount >= 1) {
        return { ok: false, reason: "A resting conversation can only be revived once" };
      }
      return {
        ok: true,
        nextState: "ACTIVE",
        changed: true,
        effects: ["conversation_revived"],
        revivedCount: ctx.revivedCount + 1,
        restingAt: null,
        checkinStartedAt: ctx.checkinStartedAt,
      };
    }

    case "MEET_AGREED": {
      if (ctx.state !== "ACTIVE" && ctx.state !== "NUDGED" && ctx.state !== "OPEN") {
        return { ok: false, reason: `Cannot plan a meet from state ${ctx.state}` };
      }
      return {
        ok: true,
        nextState: "MEET_PLANNED",
        changed: true,
        effects: ["meet_plan_created"],
        revivedCount: ctx.revivedCount,
        restingAt: ctx.restingAt,
        checkinStartedAt: ctx.checkinStartedAt,
      };
    }

    case "MEET_CANCELLED": {
      if (ctx.state !== "MEET_PLANNED") {
        return { ok: false, reason: "No active meet plan to cancel" };
      }
      return {
        ok: true,
        nextState: "ACTIVE",
        changed: true,
        effects: ["meet_plan_cancelled"],
        revivedCount: ctx.revivedCount,
        restingAt: ctx.restingAt,
        checkinStartedAt: ctx.checkinStartedAt,
      };
    }

    case "CHECKIN_SUBMITTED": {
      if (ctx.state !== "MEET_CHECKIN" && ctx.state !== "MEET_PLANNED") {
        return { ok: false, reason: `Cannot submit check-in from state ${ctx.state}` };
      }
      return {
        ok: true,
        nextState: "MET",
        changed: true,
        effects: ["meet_completed"],
        revivedCount: ctx.revivedCount,
        restingAt: ctx.restingAt,
        checkinStartedAt: ctx.checkinStartedAt,
      };
    }

    case "TICK": {
      const refTime = (ctx.lastMessageAt ?? ctx.createdAt).getTime();
      const elapsed = now.getTime() - refTime;

      if (ctx.state === "OPEN") {
        if (elapsed >= HOURS_72_MS) {
          return {
            ok: true,
            nextState: "RESTING",
            changed: true,
            effects: ["entered_rest", "slot_freed"],
            revivedCount: ctx.revivedCount,
            restingAt: now,
            checkinStartedAt: ctx.checkinStartedAt,
          };
        }
        return {
          ok: true,
          nextState: "OPEN",
          changed: false,
          effects: [],
          revivedCount: ctx.revivedCount,
          restingAt: ctx.restingAt,
          checkinStartedAt: ctx.checkinStartedAt,
        };
      }

      if (ctx.state === "ACTIVE") {
        if (elapsed >= HOURS_72_MS) {
          return {
            ok: true,
            nextState: "RESTING",
            changed: true,
            effects: ["entered_rest", "slot_freed"],
            revivedCount: ctx.revivedCount,
            restingAt: now,
            checkinStartedAt: ctx.checkinStartedAt,
          };
        }
        if (elapsed >= HOURS_48_MS) {
          return {
            ok: true,
            nextState: "NUDGED",
            changed: true,
            effects: ["gentle_nudge_sent"],
            revivedCount: ctx.revivedCount,
            restingAt: ctx.restingAt,
            checkinStartedAt: ctx.checkinStartedAt,
          };
        }
        return {
          ok: true,
          nextState: "ACTIVE",
          changed: false,
          effects: [],
          revivedCount: ctx.revivedCount,
          restingAt: ctx.restingAt,
          checkinStartedAt: ctx.checkinStartedAt,
        };
      }

      if (ctx.state === "NUDGED") {
        if (elapsed >= HOURS_72_MS) {
          return {
            ok: true,
            nextState: "RESTING",
            changed: true,
            effects: ["entered_rest", "slot_freed"],
            revivedCount: ctx.revivedCount,
            restingAt: now,
            checkinStartedAt: ctx.checkinStartedAt,
          };
        }
        return {
          ok: true,
          nextState: "NUDGED",
          changed: false,
          effects: [],
          revivedCount: ctx.revivedCount,
          restingAt: ctx.restingAt,
          checkinStartedAt: ctx.checkinStartedAt,
        };
      }

      if (ctx.state === "RESTING") {
        const restStart = (ctx.restingAt ?? ctx.lastMessageAt ?? ctx.createdAt).getTime();
        if (now.getTime() - restStart >= DAYS_7_MS) {
          return {
            ok: true,
            nextState: "CLOSED_EXPIRED",
            changed: true,
            effects: ["expired_from_rest"],
            revivedCount: ctx.revivedCount,
            restingAt: ctx.restingAt,
            checkinStartedAt: ctx.checkinStartedAt,
          };
        }
        return {
          ok: true,
          nextState: "RESTING",
          changed: false,
          effects: [],
          revivedCount: ctx.revivedCount,
          restingAt: ctx.restingAt,
          checkinStartedAt: ctx.checkinStartedAt,
        };
      }

      if (ctx.state === "MEET_PLANNED" && ctx.meetTime && now.getTime() >= ctx.meetTime.getTime()) {
        return {
          ok: true,
          nextState: "MEET_CHECKIN",
          changed: true,
          effects: ["checkin_prompted"],
          revivedCount: ctx.revivedCount,
          restingAt: ctx.restingAt,
          checkinStartedAt: now,
        };
      }

      if (ctx.state === "MEET_CHECKIN") {
        const start = (ctx.checkinStartedAt ?? ctx.meetTime ?? now).getTime();
        if (now.getTime() - start >= DAYS_7_MS) {
          return {
            ok: true,
            nextState: "CLOSED_EXPIRED",
            changed: true,
            effects: ["expired_from_checkin", "slot_freed"],
            revivedCount: ctx.revivedCount,
            restingAt: ctx.restingAt,
            checkinStartedAt: ctx.checkinStartedAt,
          };
        }
      }

      return {
        ok: true,
        nextState: ctx.state,
        changed: false,
        effects: [],
        revivedCount: ctx.revivedCount,
        restingAt: ctx.restingAt,
        checkinStartedAt: ctx.checkinStartedAt,
      };
    }
  }
}
