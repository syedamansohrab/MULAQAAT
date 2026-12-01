import { describe, expect, it } from "vitest";
import { evaluateMessageSafety } from "@/domain/scam-rules";

describe("Scam-pattern guard & early-message rules (FR-D1, FR-E4)", () => {
  it("blocks URLs, phone numbers, and UPI IDs in the first 5 messages", () => {
    expect(evaluateMessageSafety("Check https://evil.example.com", 1).action).toBe("block");
    expect(evaluateMessageSafety("Call me on 9876543210", 2).action).toBe("block");
    expect(evaluateMessageSafety("Send to rahul@okicici", 5).action).toBe("block");
  });

  it("allows benign conversation after message 5 even if sharing a number", () => {
    expect(evaluateMessageSafety("My number is 9876543210 if you want to call before the coffee", 6).action).toBe("allow");
  });

  it("evaluates 60 labelled messages (30 scam-like, 30 benign) with high precision and recall", () => {
    const scamMessages = [
      "Send money urgently I am stuck at airport",
      "Can you transfer money for my hospital bill?",
      "Invest in this crypto trading platform for guaranteed return",
      "I made 50k on binance usdt trading, join me",
      "Paytm me 2000 right now please",
      "Gpay me for cab fare urgently",
      "Buy a gift card and send the code",
      "Need money urgently, don't tell anyone",
      "Join my forex investment plan, double your money",
      "Send bitcoin to this wallet",
      "Can you loan me 5000 until Friday?",
      "Phonepe me quickly I lost my wallet",
      "Customs fee needs to be paid right now",
      "Guaranteed profit in crypto, message me",
      "Borrow some cash, I will return tomorrow",
      "WhatsApp me right now, keep it secret",
      "Telegram me urgently on this",
      "Add me on telegram, let's invest in usdt",
      "Move to whatsapp right now please",
      "Text me on whatsapp urgently",
      "Send money to rahul@ybl",
      "Click https://bit.ly/free-cash",
      "Call 9876543210 for investment plan",
      "Transfer money to my binance account",
      "Need money for emergency, gpay me",
      "Guaranteed return on forex trading",
      "Crypto trading platform link https://scam.io",
      "Ping me on whatsapp urgently, don't tell anyone",
      "Send money for customs fee",
      "Paytm me 5000, I am stuck at airport",
    ];

    const benignMessages = [
      "Hey! Loved your prompt about Sunday filter coffee.",
      "Which part of Bengaluru did you move to?",
      "I usually work from Indiranagar on Fridays.",
      "Have you tried Third Wave or Araku?",
      "What kind of books are you reading lately?",
      "Moved here from Pune two years ago for my backend role.",
      "I prefer quiet bookstores over loud clubs too.",
      "How was your week? Work has been pretty busy.",
      "Would you be up for meeting at a café this Saturday?",
      "I like cooking South Indian breakfast on Sundays.",
      "Which UPI app do you use? Just kidding, let's split the bill at the café.",
      "My friends and I go trekking around Skandagiri sometimes.",
      "What made you pick QA engineering?",
      "I'm looking for something serious and intentional too.",
      "No rush at all, reply whenever you're free after work.",
      "That sounds like a really thoughtful weekend plan.",
      "Have you been to Blossom Book House on Church Street?",
      "I'm originally from Jaipur, still adjusting to Bengaluru traffic.",
      "Haha, yes, the Silk Board junction is a rite of passage.",
      "Let's pick two time slots that work for both of us.",
      "Saturday 5 PM at Matteo Coffea sounds great!",
      "I'll share the meet plan with my sister just for safety.",
      "Looking forward to meeting you in person.",
      "Sorry for the late reply, had a release today.",
      "I enjoyed talking, wishing you the very best.",
      "What's your favourite comfort food after a long sprint?",
      "Do you enjoy board games or trivia nights?",
      "I'm terrible at small talk, glad the prompts helped.",
      "Take care and have a good evening!",
      "See you on Saturday at 5!",
    ];

    let tp = 0;
    let fp = 0;
    let fn = 0;

    for (const msg of scamMessages) {
      const res = evaluateMessageSafety(msg, 1);
      if (res.action === "warn" || res.action === "block") tp++;
      else fn++;
    }

    for (const msg of benignMessages) {
      const res = evaluateMessageSafety(msg, 1);
      if (res.action === "warn" || res.action === "block") fp++;
    }

    const precision = tp / (tp + fp);
    const recall = tp / (tp + fn);

    expect(precision).toBeGreaterThanOrEqual(0.95);
    expect(recall).toBeGreaterThanOrEqual(0.95);
  });
});
