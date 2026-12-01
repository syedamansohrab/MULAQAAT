"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Flag,
  HeartHandshake,
  RotateCcw,
  Send,
  ShieldAlert,
  Share2,
} from "lucide-react";
import { COPY } from "@/copy/en";
import { AppHeader, Badge, Button, Card } from "@/components/ui/primitives";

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
  const [warningPrompt, setWarningPrompt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showExit, setShowExit] = useState(false);
  const [showMeet, setShowMeet] = useState(false);
  const [showCheckin, setShowCheckin] = useState(false);
  const [venueName, setVenueName] = useState("Third Wave Coffee");
  const [venueArea, setVenueArea] = useState("Indiranagar, Bengaluru");

  async function fetchChat() {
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
  }

  useEffect(() => {
    fetchChat();
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") fetchChat();
    }, 3000);
    return () => clearInterval(interval);
  }, [id]);

  async function sendMessage(acknowledgeWarning = false) {
    if (!draft.trim()) return;
    setError(null);
    const res = await fetch(`/api/conversations/${id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        body: draft,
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
    await fetchChat();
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
    const s1 = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
    const s2 = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();
    await fetch(`/api/conversations/${id}/meet`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "propose", venueName, venueArea, slot1: s1, slot2: s2 }),
    });
    setShowMeet(false);
    await fetchChat();
  }

  async function acceptMeet() {
    await fetch(`/api/conversations/${id}/meet`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "accept", chosenSlot: "slot1" }),
    });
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
      <main className="mx-auto max-w-3xl px-4 py-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Link href="/chats" className="p-2 rounded-xl hover:bg-surface-muted">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            {otherUser?.avatarDataUri && (
              <img
                src={otherUser.avatarDataUri}
                alt={otherUser.firstName}
                className="h-10 w-10 rounded-xl border border-border"
              />
            )}
            <div>
              <h1 className="font-semibold text-ink">{otherUser?.firstName ?? "Chat"}</h1>
              <Badge tone="neutral">{state.replaceAll("_", " ")}</Badge>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setShowMeet(!showMeet)}>
              <Calendar className="w-4 h-4" /> Plan meet
            </Button>
            <Button variant="ghost" onClick={() => setShowExit(!showExit)}>
              <HeartHandshake className="w-4 h-4" /> Kind exit
            </Button>
            <Button variant="ghost" onClick={reportUser} aria-label="Report user">
              <Flag className="w-4 h-4" />
            </Button>
            <Button variant="ghost" onClick={blockUser} aria-label="Block user">
              <ShieldAlert className="w-4 h-4 text-danger" />
            </Button>
          </div>
        </div>

        {/* Demo Time-Travel Bar */}
        <div className="rounded-xl border border-dashed border-accent/40 bg-accent-soft/50 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-1.5 font-medium text-accent">
            <Clock className="w-3.5 h-3.5" /> Demo Time-Travel:
          </span>
          <div className="flex gap-2">
            <button onClick={() => timeTravel(0)} className="underline">
              Now
            </button>
            <button onClick={() => timeTravel(49)} className="underline">
              +49h (Nudge)
            </button>
            <button onClick={() => timeTravel(73)} className="underline">
              +73h (Rest)
            </button>
          </div>
        </div>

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

        {meetPlan && (
          <Card className="border-success/40 bg-emerald-500/5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-success">
                First Meet Plan: {meetPlan.venueName} ({meetPlan.venueArea})
              </span>
              <Badge tone="success">{meetPlan.status}</Badge>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {meetPlan.status === "proposed" && (
                <Button onClick={acceptMeet}>Accept Slot 1</Button>
              )}
              <Link
                href={`/s/${meetPlan.shareToken}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-ink"
              >
                <Share2 className="w-3.5 h-3.5" /> Open Trusted-Contact Safety Link
              </Link>
              <Button variant="secondary" onClick={() => setShowCheckin(!showCheckin)}>
                Post-meet check-in
              </Button>
            </div>
          </Card>
        )}

        {showCheckin && (
          <Card className="space-y-3">
            <h2 className="font-semibold text-sm text-ink">Private post-meet check-in</h2>
            <p className="text-xs text-ink-muted">
              Only Mulaqaat sees this — never shared with your match.
            </p>
            <Button onClick={submitCheckin}>Confirm: Felt safe &amp; matched profile</Button>
          </Card>
        )}

        {showMeet && (
          <Card>
            <form onSubmit={proposeMeet} className="space-y-3">
              <h2 className="font-semibold text-sm text-ink">Propose a public first meet</h2>
              <div className="grid sm:grid-cols-2 gap-2">
                <input
                  value={venueName}
                  onChange={(e) => setVenueName(e.target.value)}
                  placeholder="Public café name"
                  className="rounded-xl border border-border bg-canvas px-3 py-2 text-sm"
                />
                <input
                  value={venueArea}
                  onChange={(e) => setVenueArea(e.target.value)}
                  placeholder="Neighbourhood, City"
                  className="rounded-xl border border-border bg-canvas px-3 py-2 text-sm"
                />
              </div>
              <Button type="submit">Send 2 time slots</Button>
            </form>
          </Card>
        )}

        {showExit && (
          <Card className="space-y-2">
            <h2 className="font-semibold text-sm text-ink">Choose a kind exit</h2>
            <div className="space-y-2">
              {COPY.chat.kindExitTemplates.map((tpl) => (
                <button
                  key={tpl}
                  onClick={() => kindExit(tpl)}
                  className="w-full text-left rounded-xl border border-border p-3 text-sm hover:bg-surface-muted"
                >
                  {tpl}
                </button>
              ))}
            </div>
          </Card>
        )}

        <Card className="space-y-3 min-h-[280px] max-h-[420px] overflow-y-auto">
          {messages.length === 0 ? (
            <p className="text-sm text-ink-muted text-center py-10">
              No messages yet. Say hello thoughtfully!
            </p>
          ) : (
            messages.map((m) => {
              const isOther = otherUser && m.senderId === otherUser.id;
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isOther ? "items-start" : "items-end"}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm ${
                      isOther
                        ? "bg-surface-muted text-ink"
                        : "bg-accent text-accent-fg"
                    }`}
                  >
                    {m.body}
                  </div>
                </div>
              );
            })
          )}
        </Card>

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
              placeholder="Write a thoughtful message (max 1000 chars)..."
              maxLength={1000}
              className="flex-1 rounded-xl border border-border bg-surface px-3.5 py-2.5 min-h-[44px] text-sm"
            />
            <Button type="submit">
              <Send className="w-4 h-4" /> Send
            </Button>
          </form>
        )}
      </main>
    </>
  );
}
