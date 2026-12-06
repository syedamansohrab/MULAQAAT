import { isDemoMode } from "./clock";

const PERSONA_REPLIES = [
  "Thank you for sharing that! Work has been busy this week, so I really appreciate thoughtful conversations like this.",
  "That resonates a lot with me too — moving to a new city for work makes finding genuine people so much harder.",
  "I'd actually love to grab a filter coffee at a quiet café sometime this weekend if you're free. Should we use the Plan a Meet card?",
  "Haha, completely agree! What's your favourite spot around Indiranagar or Church Street?",
  "No rush at all on replies — I'm glad Mulaqaat keeps things calm and intentional.",
];

export function generateDemoPersonaReply(
  counterpartFirstName: string,
  userMessage: string,
  messageCount: number
): string | null {
  if (!isDemoMode()) return null;
  const lower = userMessage.toLowerCase();
  if (lower.includes("coffee") || lower.includes("meet") || lower.includes("saturday") || lower.includes("sunday")) {
    return `[Demo persona — ${counterpartFirstName}] A quiet café sounds lovely! Feel free to tap "Plan a Coffee Date" above and propose two time slots.`;
  }
  const reply = PERSONA_REPLIES[messageCount % PERSONA_REPLIES.length];
  return `[Demo persona — ${counterpartFirstName}] ${reply}`;
}
