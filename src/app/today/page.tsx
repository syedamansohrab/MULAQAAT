"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Briefcase,
  CheckCircle2,
  Coffee,
  Heart,
  MapPin,
  Sparkles,
  X,
  ArrowRight,
  MessageSquarePlus,
} from "lucide-react";
import { COPY } from "@/copy/en";
import { generateAvatarDataUri } from "@/domain/avatars";
import { DemoChecklist, markDemoStepDone } from "@/components/DemoChecklist";
import { AppHeader, Avatar, Badge, Button, Card, Modal } from "@/components/ui/primitives";

interface IntroItem {
  id: string;
  status: string;
  isStretch: boolean;
  reasons: string[];
  candidate: {
    id: string;
    firstName: string;
    age: number;
    city: string;
    roleTitle: string;
    intent: string;
    timeline: string;
    prompts: { prompt: string; answer: string }[];
    interests: string[];
    avatarDataUri: string;
    isDemo: boolean;
  } | null;
}

export default function TodayPage() {
  const router = useRouter();
  const [intros, setIntros] = useState<IntroItem[]>([]);
  const [myAvatarUri, setMyAvatarUri] = useState<string>(() =>
    generateAvatarDataUri("eval-a-ananya", 0)
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [mutualConvId, setMutualConvId] = useState<string | null>(null);
  const [mutualName, setMutualName] = useState<string>("");
  const [mutualAvatar, setMutualAvatar] = useState<string>("");
  const [heartBurst, setHeartBurst] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<string>("");

  const loadToday = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      const res = await fetch(silent ? "/api/today?silent=1" : "/api/today");
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      if (data.needsOnboarding) {
        router.push("/onboarding");
        return;
      }
      setIntros(data.intros ?? []);
      if (!silent) setLoading(false);
    },
    [router]
  );

  useEffect(() => {
    loadToday(false);
    fetch("/api/me/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.profile?.avatarSeed) {
          setMyAvatarUri(generateAvatarDataUri(d.profile.avatarSeed));
        }
      })
      .catch(() => {});

    const poll = setInterval(() => {
      if (document.visibilityState === "visible") loadToday(true);
    }, 3000);
    return () => clearInterval(poll);
  }, [loadToday]);

  useEffect(() => {
    function updateCountdown() {
      const now = new Date();
      const istOffsetMs = 5.5 * 60 * 60 * 1000;
      const istNow = new Date(now.getTime() + istOffsetMs);
      const target = new Date(istNow);
      target.setUTCHours(19, 0, 0, 0);
      if (istNow.getTime() >= target.getTime()) {
        target.setUTCDate(target.getUTCDate() + 1);
      }
      const diffSec = Math.max(0, Math.floor((target.getTime() - istNow.getTime()) / 1000));
      const h = String(Math.floor(diffSec / 3600)).padStart(2, "0");
      const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, "0");
      const s = String(diffSec % 60).padStart(2, "0");
      setCountdown(`${h}h ${m}m ${s}s`);
    }
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, []);

  const visibleIntros = intros.filter(
    (i) => i.status === "pending" || i.status === "saved"
  );
  const currentIntro = visibleIntros[Math.min(activeIndex, Math.max(0, visibleIntros.length - 1))];

  async function act(
    introId: string,
    action: "interested" | "pass" | "save",
    noteText?: string,
    candidateFirstName?: string,
    candidateAvatar?: string
  ) {
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/intros/${introId}/act`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, note: noteText || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error ?? "Action failed");
        return;
      }
      setIntros((prev) =>
        prev.map((item) => (item.id === introId ? { ...item, status: data.status } : item))
      );
      setNoteModalOpen(false);
      setNoteDraft("");
      setActiveIndex(0);
      if (action === "interested") {
        setHeartBurst(true);
        setTimeout(() => setHeartBurst(false), 1200);
      }
      if (data.mutual && data.conversationId) {
        markDemoStepDone("matched");
        setMutualName(candidateFirstName ?? "your match");
        setMutualAvatar(candidateAvatar ?? "");
        setMutualConvId(data.conversationId);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-2xl px-4 py-6 pb-24 sm:pb-10 space-y-5">
        <DemoChecklist />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="font-serif text-3xl text-ink">{COPY.today.title}</h1>
            <p className="text-sm text-ink-muted">
              Capped at 3 active chats so nobody gets ghosted · {COPY.today.notForMePrivate}
            </p>
          </div>
          <Badge tone="neutral">7:00 PM IST drop</Badge>
        </div>

        {/* Match 1 of 3 Stepper */}
        {visibleIntros.length > 0 && (
          <div className="flex items-center gap-2" role="tablist" aria-label="Daily introductions">
            {visibleIntros.map((item, idx) => (
              <button
                key={item.id}
                role="tab"
                aria-selected={idx === activeIndex}
                onClick={() => setActiveIndex(idx)}
                className={`flex-1 rounded-full py-2.5 px-3 min-h-[42px] text-xs sm:text-sm font-medium border transition ${
                  idx === activeIndex
                    ? "bg-gradient-to-r from-[#E65372] to-[#F27B73] text-white border-transparent shadow-sm"
                    : "bg-surface text-ink-muted border-border hover:bg-surface-muted"
                }`}
              >
                Match {idx + 1} of {visibleIntros.length}
                {item.status === "saved" ? " · Saved" : ""}
              </button>
            ))}
          </div>
        )}

        {feedback && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-danger">
            {feedback}
          </div>
        )}

        {loading ? (
          <Card className="h-72 animate-pulse bg-surface-muted">
            <div />
          </Card>
        ) : !currentIntro || !currentIntro.candidate ? (
          <Card className="text-center py-12 space-y-4">
            <Sparkles className="w-8 h-8 text-accent mx-auto" />
            <h2 className="font-serif text-2xl sm:text-3xl text-ink">
              You&apos;re all caught up for today
            </h2>
            <p className="text-base text-ink-muted max-w-md mx-auto">
              Your next 3 introductions arrive at 7:00 PM IST. Focus on the conversations you already have.
            </p>
            {countdown && (
              <div className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent-soft px-5 py-2 text-sm font-mono font-semibold text-accent">
                Next drop in {countdown}
              </div>
            )}
            <div className="pt-2">
              <Link
                href="/chats"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E65372] to-[#F27B73] px-6 py-3 min-h-[46px] text-base font-medium text-white shadow-sm"
              >
                Go to active chats <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Card>
        ) : (
          <Card className="space-y-5">
            {/* Profile Header */}
            <div className="flex items-start gap-4">
              <Avatar
                src={currentIntro.candidate.avatarDataUri}
                alt={currentIntro.candidate.firstName}
                size={88}
                rounded="full"
              />
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-2xl sm:text-3xl text-ink">
                    {currentIntro.candidate.firstName}, {currentIntro.candidate.age}
                  </h2>
                  {currentIntro.isStretch && <Badge tone="accent">Stretch pick</Badge>}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Briefcase className="w-4 h-4" /> {currentIntro.candidate.roleTitle}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-4 h-4" /> {currentIntro.candidate.city}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <Badge tone="success">
                    {currentIntro.candidate.intent.replaceAll("_", " ")}
                  </Badge>
                  <Badge tone="neutral">{currentIntro.candidate.timeline}</Badge>
                </div>
              </div>
            </div>

            {/* Cozy Pastel-Blush Callout */}
            <div className="rounded-2xl bg-accent-soft/75 border border-rose-200/70 p-4 space-y-2.5">
              <p className="text-sm font-semibold text-accent flex items-center gap-1.5">
                <Coffee className="w-4 h-4" /> Why we picked {currentIntro.candidate.firstName} for you
              </p>
              <ul className="space-y-1.5 text-sm sm:text-base text-ink">
                {currentIntro.reasons.map((r) => (
                  <li key={r} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-1" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Prompts */}
            <div className="space-y-3">
              {currentIntro.candidate.prompts.map((p) => (
                <button
                  key={p.prompt}
                  type="button"
                  onClick={() => {
                    setSelectedPrompt(p.prompt);
                    setNoteModalOpen(true);
                  }}
                  className="w-full text-left rounded-2xl border border-border bg-canvas/70 p-4 hover:border-accent/50 transition group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-ink-muted">{p.prompt}</p>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-accent">
                      <MessageSquarePlus className="w-3.5 h-3.5" /> Reply
                    </span>
                  </div>
                  <p className="text-base text-ink mt-1 leading-relaxed">{p.answer}</p>
                </button>
              ))}
            </div>

            {/* Interests */}
            {currentIntro.candidate.interests.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {currentIntro.candidate.interests.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-border bg-surface-muted px-3.5 py-1 text-sm text-ink-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Friendly Pill Action Bar */}
            <div className="pt-3 border-t border-border flex flex-wrap gap-2.5">
              <Button
                onClick={() =>
                  act(
                    currentIntro.id,
                    "interested",
                    undefined,
                    currentIntro.candidate?.firstName,
                    currentIntro.candidate?.avatarDataUri
                  )
                }
                disabled={submitting}
                className="flex-1 min-w-[160px]"
              >
                <Heart className="w-4 h-4" /> {submitting ? "Sending..." : "I'm Interested"}
              </Button>
              <Button
                variant="secondary"
                onClick={() => act(currentIntro.id, "save")}
                disabled={submitting}
              >
                <Bookmark className="w-4 h-4" /> Save for Later
              </Button>
              <Button
                variant="ghost"
                onClick={() => act(currentIntro.id, "pass")}
                disabled={submitting}
              >
                <X className="w-4 h-4" /> Not for Me
              </Button>
            </div>
          </Card>
        )}

        {/* Send Interest with Optional Note Modal */}
        <Modal
          open={noteModalOpen && Boolean(currentIntro)}
          onClose={() => setNoteModalOpen(false)}
          title={`Say hello to ${currentIntro?.candidate?.firstName ?? ""}`}
        >
          {selectedPrompt && (
            <div className="rounded-2xl bg-surface-muted p-3.5 text-sm text-ink-muted">
              Replying to: <strong className="text-ink">{selectedPrompt}</strong>
            </div>
          )}
          <textarea
            rows={3}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            maxLength={250}
            placeholder="Write a warm, specific opener (optional)..."
            className="w-full rounded-2xl border border-border bg-canvas p-3.5 text-base"
          />
          <div className="flex gap-2.5">
            <Button
              variant="secondary"
              onClick={() => setNoteModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={() =>
                currentIntro &&
                act(
                  currentIntro.id,
                  "interested",
                  noteDraft,
                  currentIntro.candidate?.firstName,
                  currentIntro.candidate?.avatarDataUri
                )
              }
              disabled={submitting}
              className="flex-1"
            >
              {submitting ? "Sending..." : "Send Hello"}
            </Button>
          </div>
        </Modal>

        {/* Celebratory Mutual Match Modal with Side-by-Side Avatars */}
        <Modal
          open={Boolean(mutualConvId)}
          onClose={() => setMutualConvId(null)}
          title="It's mutual!"
        >
          <div className="text-center space-y-4 py-2 relative overflow-hidden">
            {heartBurst && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-10 flex justify-center gap-4"
              >
                {[-32, -16, 0, 16, 32].map((offset, idx) => (
                  <Heart
                    key={offset}
                    className="w-4 h-4 text-accent fill-current animate-heart-burst"
                    style={{
                      transform: `translateX(${offset}px)`,
                      animationDelay: `${idx * 80}ms`,
                    }}
                  />
                ))}
              </div>
            )}
            <div className="flex items-center justify-center gap-3">
              <Avatar src={myAvatarUri} alt="You" size={68} rounded="full" />
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent ring-4 ring-rose-200/70 animate-pulse">
                <Heart className="w-6 h-6 fill-current" />
              </div>
              {mutualAvatar && (
                <Avatar src={mutualAvatar} alt={mutualName} size={68} rounded="full" />
              )}
            </div>
            <p className="font-serif text-2xl text-ink">
              You and {mutualName} both said yes!
            </p>
            <p className="text-base text-ink-muted">
              Ready to say hello? A calm conversation has been opened for you both.
            </p>
            <Link
              href={`/chats/${mutualConvId}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E65372] to-[#F27B73] px-5 py-3.5 min-h-[48px] text-base font-medium text-white shadow-md"
            >
              Start Talking <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Modal>
      </main>
    </>
  );
}
