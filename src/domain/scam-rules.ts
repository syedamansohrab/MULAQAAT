/**
 * Versioned scam-pattern & early-message safety rule engine (FR-D1, FR-E4).
 * Pure logic; degrades gracefully if anything unexpected happens.
 */

export const SCAM_RULES_VERSION = "1.0.0";
export const EARLY_MESSAGE_GUARD_COUNT = 5;

export type ScamRuleCategory =
  | "URL"
  | "PHONE"
  | "UPI"
  | "MONEY_REQUEST"
  | "CRYPTO_INVEST"
  | "OFF_PLATFORM_PUSH"
  | "URGENCY";

export interface ScamEvaluation {
  action: "allow" | "warn" | "block";
  flags: ScamRuleCategory[];
  reason: string | null;
  version: string;
}

const URL_REGEX = /(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(?:com|in|org|net|io|me|ly|co)\b/i;
const PHONE_REGEX = /(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/;
const UPI_REGEX = /\b[a-z0-9._-]{2,}@(?:okaxis|okicici|oksbi|okhdfcbank|ybl|ibl|axl|paytm|upi|apl)\b/i;

const MONEY_PHRASES = [
  "send money",
  "transfer money",
  "need money",
  "urgent money",
  "loan me",
  "borrow some",
  "gift card",
  "gpay me",
  "paytm me",
  "phonepe me",
  "hospital bill",
  "stuck at airport",
  "customs fee",
];

const CRYPTO_PHRASES = [
  "crypto",
  "bitcoin",
  "usdt",
  "binance",
  "forex",
  "guaranteed return",
  "guaranteed profit",
  "double your money",
  "trading platform",
  "investment plan",
];

const OFF_PLATFORM_PHRASES = [
  "whatsapp me",
  "ping me on whatsapp",
  "text me on whatsapp",
  "telegram me",
  "add me on telegram",
  "dm me on insta",
  "message me on instagram",
  "move to whatsapp",
  "move to telegram",
];

const URGENCY_PHRASES = [
  "right now",
  "urgently",
  "don't tell anyone",
  "dont tell anyone",
  "keep it secret",
  "last chance",
];

function containsAny(lower: string, phrases: string[]): boolean {
  return phrases.some((p) => lower.includes(p));
}

export function evaluateMessageSafety(
  text: string,
  messageIndexInConversation: number,
  isMeetPlanned = false
): ScamEvaluation {
  const flags: ScamRuleCategory[] = [];
  const lower = text.toLowerCase();

  if (URL_REGEX.test(text)) flags.push("URL");
  if (PHONE_REGEX.test(text)) flags.push("PHONE");
  if (UPI_REGEX.test(text)) flags.push("UPI");
  if (containsAny(lower, MONEY_PHRASES)) flags.push("MONEY_REQUEST");
  if (containsAny(lower, CRYPTO_PHRASES)) flags.push("CRYPTO_INVEST");
  if (containsAny(lower, OFF_PLATFORM_PHRASES)) flags.push("OFF_PLATFORM_PUSH");
  if (containsAny(lower, URGENCY_PHRASES)) flags.push("URGENCY");

  const isEarlyMessage = !isMeetPlanned && messageIndexInConversation <= EARLY_MESSAGE_GUARD_COUNT;

  if (isEarlyMessage && (flags.includes("URL") || flags.includes("PHONE") || flags.includes("UPI"))) {
    return {
      action: "block",
      flags,
      reason:
        "For everyone's safety, links, phone numbers, and UPI IDs can't be sent in the first 5 messages.",
      version: SCAM_RULES_VERSION,
    };
  }

  if (flags.includes("MONEY_REQUEST") || flags.includes("CRYPTO_INVEST")) {
    return {
      action: "warn",
      flags,
      reason:
        "Safety check: this message mentions money, transfers, or investing. Never send money to someone you haven't met.",
      version: SCAM_RULES_VERSION,
    };
  }

  if (flags.includes("OFF_PLATFORM_PUSH") && (isEarlyMessage || flags.includes("URGENCY"))) {
    return {
      action: "warn",
      flags,
      reason:
        "Take your time here before moving off-app. Scammers often push to leave the platform quickly.",
      version: SCAM_RULES_VERSION,
    };
  }

  return {
    action: "allow",
    flags,
    reason: null,
    version: SCAM_RULES_VERSION,
  };
}
