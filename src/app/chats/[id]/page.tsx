"use client";

import { useCallback, useEffect, useRef, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCheck,
  Clock,
  Coffee,
  Flag,
  HeartHandshake,
  RotateCcw,
  Send,
  ShieldAlert,
  Share2,
  SlidersHorizontal,
} from "lucide-react";
import { COPY } from "@/copy/en";
import { DemoChecklist, markDemoStepDone } from "@/components/DemoChecklist";
import { AppHeader, Avatar, Badge, Button, Card, Modal } from "@/components/ui/primitives";

interface ChatMessage {
  id: string;
  senderId: string;
  body: string;
  isDemoPersona: boolean;
  scamFlags: string[];
  createdAt: string;
}

interface MeetPlan {
  id: string;
  venueName: string;
  venueArea: string;
  slot1: string;
  slot2: string;
  acceptedSlot: string | null;
  status: string;
  shareToken: string;
}

export default function ChatDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [state, setState] = useState("ACTIVE");
  const [otherUser, setOtherUser] = useState<{
    id: string;
    firstName: string;
    age: number;
    city: string;
    avatarDataUri: string;
  } | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [meetPlan, setMeetPlan] = useState<MeetPlan | null>(null);
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const sendingRef = useRef(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [warningPrompt, setWarningPrompt] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showEvalTools, setShowEvalTools] = useState(false);
  const [showExit, setShowExit] = useState(false);
  const [showMeet, setShowMeet] = useState(false);
  const [showCheckin, setShowCheckin] = useState(false);
  const [venueName, setVenueName] = useState("Third Wave Coffee");
  const [venueArea, setVenueArea] = useState("Indiranagar, Bengaluru");
  const [slot1Input, setSlot1Input] = useState(() =>
    new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().slice(0, 16)
  );
  const [slot2Input, setSlot2Input] = useState(() =>
    new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString().slice(0, 16)
  );

  const fetchChat = useCallback(async () => {
    const res = await fetch(`/api/conversations/${id}/messages`);
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (!res.ok) return;
    const data = await res.json();
    setState(data.conversation.state);
    setOtherUser(data.otherUser);
    setMessages(data.messages ?? []);
    setMeetPlan(data.meetPlan ?? null);
  }, [id, router]);

  useEffect(() => {
    fetchChat();
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") fetchChat();
    }, 3000);
    return () => clearInterval(interval);
  }, [fetchChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isTyping]);

  async function sendMessage(acknowledgeWarning = false) {
    if (sendingRef.current || !draft.trim()) return;
    sendingRef.current = true;
    setIsSending(true);
    setError(null);
    const bodyText = draft;
    try {
      const res = await fetch(`/api/conversations/${id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          body: bodyText,
          clientMsgId: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          acknowledgeWarning,
        }),
      });
      const data = await res.json();
      if (res.status === 422 && data.safetyAction === "warn") {
        markDemoStepDone("testedGuard");
        setWarningPrompt(data.error);
        return;
      }
      if (res.status === 422 && data.safetyAction === "block") {
        markDemoStepDone("testedGuard");
        setError(data.error ?? "Message blocked by safety guard");
        return;
      }
      if (!res.ok) {
        setError(data.error ?? "Could not send message");
        return;
      }
      setWarningPrompt(null);
      setDraft("");

      if (data.personaReply) {
        setIsTyping(true);
        setTimeout(async () => {
          setIsTyping(false);
          await fetchChat();
        }, 900);
      } else {
        await fetchChat();
      }
    } finally {
      sendingRef.current = false;
      setIsSending(false);
    }
  }

  async function timeTravel(offsetHours: number) {
    markDemoStepDone("triedTimeTravel");
    await fetch("/api/demo/time-travel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ offsetHours }),
    });
    await fetchChat();
  }

  async function kindExit(note: string) {
    await fetch(`/api/conversations/${id}/exit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note }),
    });
    setShowExit(false);
    await fetchChat();
  }

  async function revive() {
    const res = await fetch(`/api/conversations/${id}/revive`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) setError(data.error);
    await fetchChat();
  }

  async function proposeMeet(e: React.FormEvent) {
    e.preventDefault();
    const s1 = new Date(slot1Input).toISOString();
    const s2 = new Date(slot2Input).toISOString();
    await fetch(`/api/conversations/${id}/meet`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "propose", venueName, venueArea, slot1: s1, slot2: s2 }),
    });
    markDemoStepDone("plannedMeet");
    setShowMeet(false);
    setToast(`Coffee date invite sent for ${venueName}!`);
    setTimeout(() => setToast(null), 4000);
    await fetchChat();
  }

  async function acceptMeet(chosenSlot: "slot1" | "slot2") {
    await fetch(`/api/conversations/${id}/meet`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "accept", chosenSlot }),
    });
    markDemoStepDone("plannedMeet");
    setError(null);
    setWarningPrompt(null);
    setToast("Coffee date confirmed! Your Trusted-Contact safety link is ready.");
    setTimeout(() => setToast(null), 4000);
    await fetchChat();
  }

  async function submitCheckin() {
    await fetch(`/api/conversations/${id}/checkin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ feltSafe: true, wouldMeetAgain: true, matchedProfile: true }),
    });
    setShowCheckin(false);
    await fetchChat();
  }

  async function blockUser() {
    if (!otherUser) return;
    await fetch("/api/blocks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blockedUserId: otherUser.id }),
    });
    router.push("/chats");
  }

  async function reportUser() {
    if (!otherUser) return;
    await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reportedUserId: otherUser.id,
        conversationId: id,
        reason: "User reported from chat",
      }),
    });
    setToast("Report submitted to our moderation team.");
    setTimeout(() => setToast(null), 4000);
  }

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-5 pb-24 sm:pb-10 space-y-4">
        <DemoChecklist />

        {/* Clean Chat Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/chats"
              className="p-2 rounded-full hover:bg-surface-muted min-h-[44px] inline-flex items-center"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            {otherUser?.avatarDataUri && (
              <Avatar
                src={otherUser.avatarDataUri}
                alt={otherUser.firstName}
                size={48}
                rounded="full"
              />
            )}
            <div>
              <h1 className="font-serif text-xl sm:text-2xl text-ink">
                {otherUser?.firstName ?? "Chat"}
              </h1>
              <Badge
                tone={
                  state === "NUDGED"
                    ? "warning"
                    : state === "MEET_PLANNED" || state === "MET"
                      ? "success"
                      : "neutral"
                }
              >
                {state.replaceAll("_", " ")}
              </Badge>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => setShowMeet(true)}>
              <Coffee className="w-4 h-4" /> Plan a Coffee Date
            </Button>
            <Button variant="secondary" onClick={() => setShowExit(true)}>
              <HeartHandshake className="w-4 h-4" /> Kind Goodbye
            </Button>
            <Button
              variant="ghost"
              onClick={() => setShowEvalTools(!showEvalTools)}
              aria-label="Time-travel demo controls"
              title="Time-Travel Controls"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </Button>
            <Button variant="ghost" onClick={reportUser} aria-label="Report user">
              <Flag className="w-4 h-4" />
            </Button>
            <Button variant="ghost" onClick={blockUser} aria-label="Block user">
              <ShieldAlert className="w-4 h-4 text-danger" />
            </Button>
          </div>
        </div>

        {/* Collapsible Time-Travel Bar */}
        {showEvalTools && (
          <div className="rounded-2xl border border-rose-200 bg-accent-soft/70 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="flex items-center gap-1.5 font-medium text-accent">
              <Clock className="w-4 h-4" /> Demo Time-Travel:
            </span>
            <div className="flex gap-4">
              <button onClick={() => timeTravel(0)} className="font-medium hover:underline">
                Reset (Now)
              </button>
              <button onClick={() => timeTravel(49)} className="font-medium hover:underline">
                +49h (Nudge)
              </button>
              <button onClick={() => timeTravel(73)} className="font-medium hover:underline">
                +73h (Rest)
              </button>
            </div>
          </div>
        )}

        {state === "NUDGED" && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-sm text-warning">
            {COPY.chat.nudgeBanner}
          </div>
        )}

        {state === "RESTING" && (
          <Card className="flex flex-wrap items-center justify-between gap-3 bg-surface-muted">
            <p className="text-sm sm:text-base text-ink-muted">{COPY.chat.restingBanner}</p>
            <Button variant="secondary" onClick={revive}>
              <RotateCcw className="w-4 h-4" /> Revive once
            </Button>
          </Card>
        )}

        {/* Airy White Chat Card */}
        <Card className="space-y-4 min-h-[320px] max-h-[460px] overflow-y-auto">
          {messages.length === 0 ? (
            <p className="text-base text-ink-muted text-center py-10">
              No messages yet. Say something warm and real!
            </p>
          ) : (
            messages.map((m) => {
              const isOther = otherUser && m.senderId === otherUser.id;
              const timeStr = new Date(m.createdAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              });
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isOther ? "items-start" : "items-end"}`}
                >
                  <div
                    className={`max-w-[82%] rounded-3xl px-4 py-3 text-base leading-relaxed ${
                      isOther
                        ? "bg-surface-muted text-ink rounded-bl-md"
                        : "bg-gradient-to-r from-[#E65372] to-[#F27B73] text-white rounded-br-md shadow-sm"
                    }`}
                  >
                    {m.body}
                  </div>
                  <span className="mt-1 px-1.5 inline-flex items-center gap-1 text-xs text-ink-muted">
                    {timeStr}
                    {!isOther && <CheckCheck className="w-3.5 h-3.5 text-accent" />}
                  </span>
                </div>
              );
            })
          )}

          {isTyping && (
            <div className="flex items-start">
              <div className="rounded-3xl bg-surface-muted px-4 py-2.5 text-sm text-ink-muted animate-pulse">
                {otherUser?.firstName ?? "Match"} is typing...
              </div>
            </div>
          )}

          {/* Cute Coffee-Date Invitation Ticket */}
          {meetPlan && (
            <div className="rounded-3xl border-2 border-dashed border-rose-200 bg-accent-soft/40 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif text-xl text-ink flex items-center gap-2">
                  <Coffee className="w-5 h-5 text-accent" />
                  Coffee Date: {meetPlan.venueName}
                </span>
                <Badge tone="success">{meetPlan.status}</Badge>
              </div>
              <p className="text-sm text-ink-muted">{meetPlan.venueArea}</p>
              {meetPlan.acceptedSlot ? (
                <p className="text-sm font-semibold text-success">
                  Confirmed for {new Date(meetPlan.acceptedSlot).toLocaleString()}
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => acceptMeet("slot1")}>
                    Accept This Time ({new Date(meetPlan.slot1).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" })})
                  </Button>
                  <Button variant="secondary" onClick={() => acceptMeet("slot2")}>
                    Accept ({new Date(meetPlan.slot2).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" })})
                  </Button>
                </div>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href={`/s/${meetPlan.shareToken}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-xs sm:text-sm font-medium text-ink hover:bg-surface-muted"
                >
                  <Share2 className="w-3.5 h-3.5 text-accent" /> Trusted-Contact Safety Link
                </Link>
                <Button variant="ghost" onClick={() => setShowCheckin(true)}>
                  Post-meet check-in
                </Button>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </Card>

        {toast && (
          <div className="animate-pop-in rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm sm:text-base text-success font-medium">
            {toast}
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm sm:text-base text-danger">
            {error}
          </div>
        )}

        {warningPrompt && (
          <Card className="border-amber-200 bg-amber-50 space-y-3">
            <p className="text-sm sm:text-base font-medium text-warning">{warningPrompt}</p>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setWarningPrompt(null)}>
                Edit message
              </Button>
              <Button onClick={() => sendMessage(true)}>Send anyway</Button>
            </div>
          </Card>
        )}

        {!state.startsWith("CLOSED_") && state !== "RESTING" && (() => {
          const humanCount = messages.filter((m) => !m.isDemoPersona).length;
          const isUnlocked = state === "MEET_PLANNED" || state === "MET" || humanCount >= 5;
          return (
            <div className="space-y-2">
              <p className="text-xs sm:text-sm text-ink-muted px-1">
                {isUnlocked ? (
                  <span className="text-success font-medium">
                    Phone numbers &amp; links unlocked
                  </span>
                ) : (
                  <span>
                    For your safety, phone numbers and links unlock after 5 messages ({5 - humanCount} left)—or as soon as you plan a coffee date.
                  </span>
                )}
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage(false);
                }}
                className="flex gap-2"
              >
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a warm message..."
                  maxLength={1000}
                  disabled={isSending}
                  className="flex-1 rounded-full border border-border bg-surface px-5 py-3 min-h-[48px] text-base disabled:opacity-60"
                />
                <Button type="submit" disabled={isSending || !draft.trim()}>
                  <Send className="w-4 h-4" /> {isSending ? "Sending..." : "Send"}
                </Button>
              </form>
            </div>
          );
        })()}

        {/* Modals */}
        <Modal open={showExit} onClose={() => setShowExit(false)} title="Send a kind goodbye">
          <p className="text-sm text-ink-muted">
            Ending a conversation kindly frees your active slot immediately with zero guilt.
          </p>
          <div className="space-y-2">
            {COPY.chat.kindExitTemplates.map((tpl) => (
              <button
                key={tpl}
                onClick={() => kindExit(tpl)}
                className="w-full text-left rounded-2xl border border-border p-3.5 text-sm sm:text-base hover:bg-surface-muted transition"
              >
                {tpl}
              </button>
            ))}
          </div>
        </Modal>

        <Modal open={showMeet} onClose={() => setShowMeet(false)} title="Plan a Coffee Date">
          <form onSubmit={proposeMeet} className="space-y-4">
            <div>
              <p className="text-sm font-medium text-ink-muted mb-2">
                Quick-pick Partner Cafés (Bengaluru)
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: "Third Wave Coffee", area: "Indiranagar, Bengaluru" },
                  { name: "Blue Tokai", area: "Koramangala, Bengaluru" },
                  { name: "Matteo Coffea", area: "Church St, Bengaluru" },
                  { name: "Araku Coffee", area: "Indiranagar, Bengaluru" },
                ].map((cafe) => (
                  <button
                    key={cafe.name}
                    type="button"
                    onClick={() => {
                      setVenueName(cafe.name);
                      setVenueArea(cafe.area);
                    }}
                    className={`flex items-center gap-2 rounded-2xl border p-2.5 text-left text-xs sm:text-sm transition ${
                      venueName === cafe.name
                        ? "border-accent bg-accent-soft text-accent font-medium"
                        : "border-border bg-canvas text-ink-muted hover:text-ink"
                    }`}
                  >
                    <Coffee className="w-4 h-4 shrink-0" />
                    <span className="truncate">{cafe.name}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-ink-muted">Public café or venue</label>
              <input
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                required
                className="mt-1 w-full rounded-2xl border border-border bg-canvas px-4 py-2.5 min-h-[44px] text-base"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-ink-muted">Neighbourhood, City</label>
              <input
                value={venueArea}
                onChange={(e) => setVenueArea(e.target.value)}
                required
                className="mt-1 w-full rounded-2xl border border-border bg-canvas px-4 py-2.5 min-h-[44px] text-base"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-ink-muted">Option 1</label>
              <input
                type="datetime-local"
                value={slot1Input}
                onChange={(e) => setSlot1Input(e.target.value)}
                required
                className="mt-1 w-full rounded-2xl border border-border bg-canvas px-4 py-2.5 min-h-[44px] text-base"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-ink-muted">Option 2</label>
              <input
                type="datetime-local"
                value={slot2Input}
                onChange={(e) => setSlot2Input(e.target.value)}
                required
                className="mt-1 w-full rounded-2xl border border-border bg-canvas px-4 py-2.5 min-h-[44px] text-base"
              />
            </div>
            <Button type="submit" className="w-full">
              Send Coffee Date Invite
            </Button>
          </form>
        </Modal>

        <Modal open={showCheckin} onClose={() => setShowCheckin(false)} title="Private post-meet check-in">
          <p className="text-base text-ink-muted">
            Only Mulaqaat sees this feedback — it is never shared with your match and helps keep our community safe.
          </p>
          <Button onClick={submitCheckin} className="w-full">
            Confirm: Felt safe &amp; matched profile
          </Button>
        </Modal>
      </main>
    </>
  );
}
