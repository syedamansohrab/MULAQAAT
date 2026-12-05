"use client";

import { useCallback, useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCheck,
  Clock,
  Flag,
  HeartHandshake,
  RotateCcw,
  Send,
  ShieldAlert,
  Share2,
  SlidersHorizontal,
} from "lucide-react";
import { COPY } from "@/copy/en";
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

  async function sendMessage(acknowledgeWarning = false) {
    if (!draft.trim()) return;
    setError(null);
    const bodyText = draft;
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
      setWarningPrompt(data.error);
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
  }

  async function timeTravel(offsetHours: number) {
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
    setShowMeet(false);
    setToast(`Meet proposal sent for ${venueName}!`);
    setTimeout(() => setToast(null), 4000);
    await fetchChat();
  }

  async function acceptMeet(chosenSlot: "slot1" | "slot2") {
    await fetch(`/api/conversations/${id}/meet`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "accept", chosenSlot }),
    });
    setToast("Meet confirmed! Your Trusted-Contact safety link is ready.");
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
    setError("Report submitted to our moderation team.");
  }

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-5 pb-24 sm:pb-10 space-y-4">
        {/* Chat Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Link href="/chats" className="p-2 rounded-xl hover:bg-surface-muted min-h-[44px] inline-flex items-center">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            {otherUser?.avatarDataUri && (
              <Avatar src={otherUser.avatarDataUri} alt={otherUser.firstName} size={44} />
            )}
            <div>
              <h1 className="font-semibold text-ink">{otherUser?.firstName ?? "Chat"}</h1>
              <div className="flex items-center gap-2">
                <Badge tone={state === "NUDGED" ? "warning" : state === "MEET_PLANNED" || state === "MET" ? "success" : "neutral"}>
                  {state.replaceAll("_", " ")}
                </Badge>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button variant="secondary" onClick={() => setShowMeet(true)}>
              <Calendar className="w-4 h-4" /> Plan meet
            </Button>
            <Button variant="ghost" onClick={() => setShowExit(true)}>
              <HeartHandshake className="w-4 h-4" /> Kind exit
            </Button>
            <Button
              variant="ghost"
              onClick={() => setShowEvalTools(!showEvalTools)}
              aria-label="Evaluator time-travel controls"
              title="Evaluator Time-Travel"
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

        {/* Collapsible Evaluator Time-Travel Drawer */}
        {showEvalTools && (
          <div className="rounded-xl border border-accent/30 bg-accent-soft/60 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1.5 font-medium text-accent">
              <Clock className="w-3.5 h-3.5" /> Evaluator Time-Travel:
            </span>
            <div className="flex gap-3">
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
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-sm text-warning">
            {COPY.chat.nudgeBanner}
          </div>
        )}

        {state === "RESTING" && (
          <Card className="flex flex-wrap items-center justify-between gap-3 bg-surface-muted">
            <p className="text-sm text-ink-muted">{COPY.chat.restingBanner}</p>
            <Button variant="secondary" onClick={revive}>
              <RotateCcw className="w-4 h-4" /> Revive once
            </Button>
          </Card>
        )}

        {/* Messages + Inline Meet Card */}
        <Card className="space-y-3 min-h-[300px] max-h-[440px] overflow-y-auto">
          {messages.length === 0 ? (
            <p className="text-sm text-ink-muted text-center py-10">
              No messages yet. Say hello thoughtfully!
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
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      isOther
                        ? "bg-surface-muted text-ink rounded-bl-sm"
                        : "bg-accent text-accent-fg rounded-br-sm"
                    }`}
                  >
                    {m.body}
                  </div>
                  <span className="mt-1 px-1 inline-flex items-center gap-1 text-[10px] text-ink-muted">
                    {timeStr}
                    {!isOther && <CheckCheck className="w-3 h-3 text-accent" />}
                  </span>
                </div>
              );
            })
          )}

          {isTyping && (
            <div className="flex items-start">
              <div className="rounded-2xl bg-surface-muted px-3.5 py-2 text-xs text-ink-muted animate-pulse">
                {otherUser?.firstName ?? "Match"} is typing...
              </div>
            </div>
          )}

          {meetPlan && (
            <div className="rounded-2xl border border-success/40 bg-emerald-500/5 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-success">
                  First Meet: {meetPlan.venueName}
                </span>
                <Badge tone="success">{meetPlan.status}</Badge>
              </div>
              <p className="text-xs text-ink-muted">{meetPlan.venueArea}</p>
              {meetPlan.acceptedSlot ? (
                <p className="text-xs font-medium text-ink">
                  Confirmed: {new Date(meetPlan.acceptedSlot).toLocaleString()}
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => acceptMeet("slot1")}>
                    Accept {new Date(meetPlan.slot1).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" })}
                  </Button>
                  <Button variant="secondary" onClick={() => acceptMeet("slot2")}>
                    Accept {new Date(meetPlan.slot2).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" })}
                  </Button>
                </div>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href={`/s/${meetPlan.shareToken}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-ink hover:bg-surface-muted"
                >
                  <Share2 className="w-3.5 h-3.5" /> Trusted-Contact Safety Link
                </Link>
                <Button variant="ghost" onClick={() => setShowCheckin(true)}>
                  Post-meet check-in
                </Button>
              </div>
            </div>
          )}
        </Card>

        {toast && (
          <div className="animate-pop-in rounded-2xl border border-success/40 bg-emerald-500/10 px-4 py-3 text-sm text-success font-medium">
            {toast}
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-danger/10 p-3 text-sm text-danger">{error}</div>
        )}

        {warningPrompt && (
          <Card className="border-warning/40 bg-amber-500/10 space-y-2">
            <p className="text-sm font-medium text-warning">{warningPrompt}</p>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setWarningPrompt(null)}>
                Edit message
              </Button>
              <Button onClick={() => sendMessage(true)}>Send anyway</Button>
            </div>
          </Card>
        )}

        {!state.startsWith("CLOSED_") && state !== "RESTING" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-ink-muted px-1">
              {state === "MEET_PLANNED" || state === "MET" || messages.length >= 5 ? (
                <span className="text-success font-medium">
                  Contact sharing unlocked
                </span>
              ) : (
                <span>
                  Safety guard: {5 - messages.length} message
                  {5 - messages.length === 1 ? "" : "s"} until phone/link sharing unlocks (or plan a meet)
                </span>
              )}
              <span>Max 1,000 chars</span>
            </div>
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
                placeholder="Write a thoughtful message..."
                maxLength={1000}
                className="flex-1 rounded-xl border border-border bg-surface px-3.5 py-2.5 min-h-[44px] text-sm"
              />
              <Button type="submit">
                <Send className="w-4 h-4" /> Send
              </Button>
            </form>
          </div>
        )}

        {/* Modals */}
        <Modal open={showExit} onClose={() => setShowExit(false)} title="Choose a kind exit">
          <p className="text-xs text-ink-muted">
            Ending a conversation kindly frees your active slot immediately with zero guilt.
          </p>
          <div className="space-y-2">
            {COPY.chat.kindExitTemplates.map((tpl) => (
              <button
                key={tpl}
                onClick={() => kindExit(tpl)}
                className="w-full text-left rounded-xl border border-border p-3 text-sm hover:bg-surface-muted transition"
              >
                {tpl}
              </button>
            ))}
          </div>
        </Modal>

        <Modal open={showMeet} onClose={() => setShowMeet(false)} title="Propose a public first meet">
          <form onSubmit={proposeMeet} className="space-y-3">
            <div>
              <p className="text-xs font-medium text-ink-muted mb-1.5">
                Quick-pick Partner Cafés (Bengaluru)
              </p>
              <div className="flex flex-wrap gap-1.5">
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
                    className={`rounded-full border px-2.5 py-1 text-xs transition ${
                      venueName === cafe.name
                        ? "border-accent bg-accent-soft text-accent font-medium"
                        : "border-border bg-canvas text-ink-muted hover:text-ink"
                    }`}
                  >
                    {cafe.name} · {cafe.area.split(",")[0]}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-ink-muted">Public café or venue</label>
              <input
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-border bg-canvas px-3 py-2.5 min-h-[44px] text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink-muted">Neighbourhood, City</label>
              <input
                value={venueArea}
                onChange={(e) => setVenueArea(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-border bg-canvas px-3 py-2.5 min-h-[44px] text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink-muted">Option 1</label>
              <input
                type="datetime-local"
                value={slot1Input}
                onChange={(e) => setSlot1Input(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-border bg-canvas px-3 py-2.5 min-h-[44px] text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink-muted">Option 2</label>
              <input
                type="datetime-local"
                value={slot2Input}
                onChange={(e) => setSlot2Input(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-border bg-canvas px-3 py-2.5 min-h-[44px] text-sm"
              />
            </div>
            <Button type="submit" className="w-full">
              Send 2 time slots
            </Button>
          </form>
        </Modal>

        <Modal open={showCheckin} onClose={() => setShowCheckin(false)} title="Private post-meet check-in">
          <p className="text-sm text-ink-muted">
            Only Mulaqaat sees this feedback — it is never shared with your match and powers our meet-through safety metrics.
          </p>
          <Button onClick={submitCheckin} className="w-full">
            Confirm: Felt safe &amp; matched profile
          </Button>
        </Modal>
      </main>
    </>
  );
}
