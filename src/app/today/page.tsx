"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, Heart, Sparkles, X, ArrowRight } from "lucide-react";
import { COPY } from "@/copy/en";
import { AppHeader, Badge, Button, Card } from "@/components/ui/primitives";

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
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [mutualConvId, setMutualConvId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function loadToday() {
    setLoading(true);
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
    setLoading(false);
  }

  useEffect(() => {
    loadToday();
  }, []);

  async function act(introId: string, action: "interested" | "pass" | "save") {
    setFeedback(null);
    const res = await fetch(`/api/intros/${introId}/act`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, note: notes[introId] || undefined }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error ?? "Action failed");
      return;
    }
    setIntros((prev) =>
      prev.map((item) => (item.id === introId ? { ...item, status: data.status } : item))
    );
    if (data.mutual && data.conversationId) {
      setMutualConvId(data.conversationId);
    }
  }

  const visibleIntros = intros.filter(
    (i) => i.status === "pending" || i.status === "saved"
  );

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="font-serif text-3xl text-ink">{COPY.today.title}</h1>
            <p className="text-sm text-ink-muted">{COPY.today.notForMePrivate}</p>
          </div>
          <Badge tone="neutral">Drop: 7:00 PM IST</Badge>
        </div>

        {mutualConvId && (
          <Card className="border-success/40 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-success">{COPY.today.mutualToast}</p>
              <p className="text-xs text-ink-muted">
                A new conversation has been opened using 1 active slot.
              </p>
            </div>
            <Link
              href={`/chats/${mutualConvId}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-success px-4 py-2.5 min-h-[44px] text-sm font-medium text-white"
            >
              Open chat <ArrowRight className="w-4 h-4" />
            </Link>
          </Card>
        )}

        {feedback && (
          <div className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
            {feedback}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <Card key={n} className="h-48 animate-pulse bg-surface-muted" >
                <div />
              </Card>
            ))}
          </div>
        ) : visibleIntros.length === 0 ? (
          <Card className="text-center py-12 space-y-3">
            <Sparkles className="w-8 h-8 text-accent mx-auto" />
            <h2 className="font-serif text-2xl text-ink">{COPY.today.emptyTitle}</h2>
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
          <div className="space-y-5">
            {visibleIntros.map((intro) => {
              const c = intro.candidate;
              if (!c) return null;
              return (
                <Card key={intro.id} className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={c.avatarDataUri}
                        alt={c.firstName}
                        className="h-16 w-16 rounded-2xl border border-border"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-semibold text-lg text-ink">
                            {c.firstName}, {c.age}
                          </h2>
                          {intro.isStretch && <Badge tone="accent">Stretch pick</Badge>}
                        </div>
                        <p className="text-sm text-ink-muted">
                          {c.roleTitle} · {c.city}
                        </p>
                        <p className="text-xs text-ink-muted mt-0.5">
                          Intent: {c.intent.replaceAll("_", " ")} · {c.timeline}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-surface-muted/70 p-3.5 space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                      Why you two
                    </p>
                    <ul className="space-y-1 text-sm text-ink">
                      {intro.reasons.map((r) => (
                        <li key={r}>• {r}</li>
                      ))}
                    </ul>
                  </div>

                  {c.prompts.slice(0, 2).map((p) => (
                    <div key={p.prompt} className="space-y-1">
                      <p className="text-xs font-medium text-ink-muted">{p.prompt}</p>
                      <p className="text-sm text-ink">{p.answer}</p>
                    </div>
                  ))}

                  <div className="pt-2 border-t border-border space-y-3">
                    <input
                      type="text"
                      value={notes[intro.id] ?? ""}
                      onChange={(e) =>
                        setNotes((prev) => ({ ...prev, [intro.id]: e.target.value }))
                      }
                      placeholder="Optional note replying to a prompt..."
                      maxLength={250}
                      className="w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 min-h-[44px] text-sm"
                    />
                    <div className="flex flex-wrap gap-2">
                      <Button onClick={() => act(intro.id, "interested")} className="flex-1">
                        <Heart className="w-4 h-4" /> Interested
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => act(intro.id, "save")}
                      >
                        <Bookmark className="w-4 h-4" /> Save
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => act(intro.id, "pass")}
                      >
                        <X className="w-4 h-4" /> Not for me
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
