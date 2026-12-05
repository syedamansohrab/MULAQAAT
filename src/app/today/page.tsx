"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Briefcase,
  CheckCircle2,
  Heart,
  MapPin,
  Sparkles,
  X,
  ArrowRight,
  MessageSquarePlus,
} from "lucide-react";
import { COPY } from "@/copy/en";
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
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [mutualConvId, setMutualConvId] = useState<string | null>(null);
  const [mutualName, setMutualName] = useState<string>("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<string>("");

  const loadToday = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      const res = await fetch("/api/today");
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
    candidateFirstName?: string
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
      if (data.mutual && data.conversationId) {
        setMutualName(candidateFirstName ?? "your match");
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="font-serif text-3xl text-ink">{COPY.today.title}</h1>
            <p className="text-xs text-ink-muted">{COPY.today.notForMePrivate}</p>
          </div>
          <Badge tone="neutral">Drop: 7:00 PM IST</Badge>
        </div>

        {/* 1-of-3 Stepper Pills */}
        {visibleIntros.length > 0 && (
          <div className="flex items-center gap-2" role="tablist" aria-label="Daily introductions">
            {visibleIntros.map((item, idx) => (
              <button
                key={item.id}
                role="tab"
                aria-selected={idx === activeIndex}
                onClick={() => setActiveIndex(idx)}
                className={`flex-1 rounded-xl py-2 px-3 min-h-[40px] text-xs font-medium border transition ${
                  idx === activeIndex
                    ? "bg-accent text-accent-fg border-accent shadow-sm"
                    : "bg-surface text-ink-muted border-border hover:bg-surface-muted"
                }`}
              >
                {idx + 1} of {visibleIntros.length}
                {item.status === "saved" ? " · Saved" : ""}
              </button>
            ))}
          </div>
        )}

        {feedback && (
          <div className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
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
            <h2 className="font-serif text-2xl text-ink">{COPY.today.emptyTitle}</h2>
            {countdown && (
              <div className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent-soft px-4 py-1.5 text-sm font-mono text-accent">
                Next drop in {countdown}
              </div>
            )}
            <p className="text-sm text-ink-muted max-w-md mx-auto">
              {COPY.today.emptySubtitle}
            </p>
            <div className="pt-2">
              <Link
                href="/chats"
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 min-h-[44px] text-sm font-medium text-accent-fg"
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
                size={76}
                rounded="full"
              />
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-2xl text-ink">
                    {currentIntro.candidate.firstName}, {currentIntro.candidate.age}
                  </h2>
                  {currentIntro.isStretch && <Badge tone="accent">Stretch pick</Badge>}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5" /> {currentIntro.candidate.roleTitle}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {currentIntro.candidate.city}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  <Badge tone="success">
                    {currentIntro.candidate.intent.replaceAll("_", " ")}
                  </Badge>
                  <Badge tone="neutral">{currentIntro.candidate.timeline}</Badge>
                </div>
              </div>
            </div>

            {/* Why You Two */}
            <div className="rounded-2xl bg-surface-muted/70 p-4 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Why you two
              </p>
              <ul className="space-y-1.5 text-sm text-ink">
                {currentIntro.reasons.map((r) => (
                  <li key={r} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Prompts (tap any prompt to reply with a note) */}
            <div className="space-y-3">
              {currentIntro.candidate.prompts.map((p) => (
                <button
                  key={p.prompt}
                  type="button"
                  onClick={() => {
                    setSelectedPrompt(p.prompt);
                    setNoteModalOpen(true);
                  }}
                  className="w-full text-left rounded-2xl border border-border bg-canvas/60 p-4 hover:border-accent/50 transition group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-ink-muted">{p.prompt}</p>
                    <span className="inline-flex items-center gap-1 text-[11px] text-accent opacity-80 group-hover:opacity-100">
                      <MessageSquarePlus className="w-3.5 h-3.5" /> Reply
                    </span>
                  </div>
                  <p className="text-sm text-ink mt-1 leading-relaxed">{p.answer}</p>
                </button>
              ))}
            </div>

            {/* Interests */}
            {currentIntro.candidate.interests.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {currentIntro.candidate.interests.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-border bg-surface-muted/50 px-3 py-1 text-xs text-ink-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Primary Actions */}
            <div className="pt-2 border-t border-border flex flex-wrap gap-2">
              <Button
                onClick={() => {
                  setSelectedPrompt(null);
                  setNoteModalOpen(true);
                }}
                className="flex-1"
              >
                <Heart className="w-4 h-4" /> Interested
              </Button>
              <Button
                variant="secondary"
                onClick={() => act(currentIntro.id, "save")}
                disabled={submitting}
              >
                <Bookmark className="w-4 h-4" /> Save
              </Button>
              <Button
                variant="ghost"
                onClick={() => act(currentIntro.id, "pass")}
                disabled={submitting}
              >
                <X className="w-4 h-4" /> Not for me
              </Button>
            </div>
          </Card>
        )}

        {/* Send Interest with Optional Note Modal */}
        <Modal
          open={noteModalOpen && Boolean(currentIntro)}
          onClose={() => setNoteModalOpen(false)}
          title={`Send interest to ${currentIntro?.candidate?.firstName ?? ""}`}
        >
          {selectedPrompt && (
            <div className="rounded-xl bg-surface-muted p-3 text-xs text-ink-muted">
              Replying to: <strong className="text-ink">{selectedPrompt}</strong>
            </div>
          )}
          <textarea
            rows={3}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            maxLength={250}
            placeholder="Write a warm, specific opener (optional)..."
            className="w-full rounded-xl border border-border bg-canvas p-3 text-sm"
          />
          <div className="flex gap-2">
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
                  currentIntro.candidate?.firstName
                )
              }
              disabled={submitting}
              className="flex-1"
            >
              {submitting ? "Sending..." : "Send interest"}
            </Button>
          </div>
        </Modal>

        {/* Mutual Match Celebration Modal */}
        <Modal
          open={Boolean(mutualConvId)}
          onClose={() => setMutualConvId(null)}
          title="It's mutual!"
        >
          <div className="text-center space-y-3 py-2">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-success ring-4 ring-emerald-500/20 animate-pulse mx-auto">
              <Heart className="w-7 h-7 fill-current" />
            </div>
            <p className="font-serif text-2xl text-ink">{COPY.today.mutualToast}</p>
            <p className="text-sm text-ink-muted">
              You and <strong>{mutualName}</strong> both expressed interest. A conversation has been opened using 1 active slot.
            </p>
            <Link
              href={`/chats/${mutualConvId}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-success px-4 py-3 min-h-[44px] text-sm font-medium text-white"
            >
              Start talking <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Modal>
      </main>
    </>
  );
}
