"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, RotateCcw, Shield } from "lucide-react";
import { generateAvatarDataUri } from "@/domain/avatars";
import { Avatar, Badge, Button, Card } from "@/components/ui/primitives";

const WALKTHROUGH_STEPS = [
  {
    num: "01",
    title: "Match with Rohit",
    desc: "Continue as Ananya, read why we picked Rohit, and tap I'm Interested.",
  },
  {
    num: "02",
    title: "Test Phone-Number Guard",
    desc: "Try sending a phone number in the first 5 messages to see the safety guard.",
  },
  {
    num: "03",
    title: "Try Time-Travel",
    desc: "Preview the 48-hour gentle nudge and 72-hour resting state inside chat.",
  },
  {
    num: "04",
    title: "Plan a Coffee Date",
    desc: "Pick a Bengaluru café in one tap and open the Trusted-Contact safety card.",
  },
];

export default function DemoGuidePage() {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);
  const [resetMsg, setResetMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ananyaAvatar = generateAvatarDataUri("eval-a-ananya", 0);
  const rohitAvatar = generateAvatarDataUri("eval-b-rohit", 1);

  async function handleResetDemo() {
    setResetting(true);
    setResetMsg(null);
    setError(null);
    try {
      const res = await fetch("/api/demo/reset", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Reset failed");
        return;
      }
      if (typeof window !== "undefined") {
        window.localStorage.removeItem("mulaqaat_demo_checklist_v1");
      }
      setResetMsg("Fresh demo ready! Ananya and Rohit are back at the start.");
    } catch {
      setError("Network error while resetting demo.");
    } finally {
      setResetting(false);
    }
  }

  async function loginAs(
    account: "eval.a@demo.invalid" | "eval.b@demo.invalid" | "mod@demo.invalid"
  ) {
    setLoading(account);
    setError(null);
    try {
      const res = await fetch("/api/auth/demo-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ account }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Demo login failed");
        return;
      }
      router.push(data.redirectTo ?? "/today");
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm sm:text-base text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="w-4 h-4" /> Back to home
        </Link>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={handleResetDemo}
            disabled={resetting}
            className="min-h-[40px] py-1.5 px-3.5 text-xs sm:text-sm"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${resetting ? "animate-spin" : ""}`} />
            {resetting ? "Resetting..." : "Reset Demo Data"}
          </Button>
          <Badge tone="accent">30-Second Demo</Badge>
        </div>
      </div>

      {resetMsg && (
        <div className="animate-pop-in rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm sm:text-base text-success">
          {resetMsg}
        </div>
      )}

      <section className="space-y-3 max-w-2xl">
        <h1 className="font-serif text-4xl sm:text-5xl text-ink leading-tight">
          Choose who you&apos;d like to try Mulaqaat as
        </h1>
        <p className="text-base text-ink-muted leading-relaxed">
          No signup needed. Demo profiles are clearly labelled <strong>(Demo)</strong> and reply automatically so you can test the full experience in under a minute.
        </p>
      </section>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-danger">
          {error}
        </div>
      )}

      {/* Two Hero Dating Cards */}
      <div className="grid gap-5 sm:grid-cols-2">
        <Card className="flex flex-col justify-between space-y-5">
          <div className="flex items-start gap-4">
            <Avatar src={ananyaAvatar} alt="Ananya" size={68} rounded="full" />
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-serif text-2xl text-ink whitespace-nowrap">Ananya, 26</h2>
                <Badge tone="accent">Start here</Badge>
              </div>
              <p className="text-sm font-medium text-accent">
                Bengaluru · Filter coffee &amp; Cubbon Park walks
              </p>
              <p className="text-sm text-ink-muted leading-relaxed pt-1">
                See today&apos;s 3 matches &amp; chat — automatically hides you from coworkers.
              </p>
            </div>
          </div>
          <Button
            onClick={() => loginAs("eval.a@demo.invalid")}
            disabled={loading !== null}
            className="w-full"
          >
            {loading === "eval.a@demo.invalid" ? "Opening..." : "Continue as Ananya"}{" "}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Card>

        <Card className="flex flex-col justify-between space-y-5">
          <div className="flex items-start gap-4">
            <Avatar src={rohitAvatar} alt="Rohit" size={68} rounded="full" />
            <div className="space-y-1 min-w-0">
              <h2 className="font-serif text-2xl text-ink whitespace-nowrap">Rohit, 28</h2>
              <p className="text-sm font-medium text-ink-muted">
                Bengaluru · Indie playlists &amp; weekend runs
              </p>
              <p className="text-sm text-ink-muted leading-relaxed pt-1">
                Open Rohit&apos;s side in a second window to test live two-way matching.
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            onClick={() => loginAs("eval.b@demo.invalid")}
            disabled={loading !== null}
            className="w-full"
          >
            {loading === "eval.b@demo.invalid" ? "Opening..." : "Continue as Rohit"}{" "}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Card>
      </div>

      {/* Subtle Secondary Utility Bar */}
      <div className="rounded-2xl border border-border bg-surface px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-success">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm sm:text-base font-medium text-ink">
              Trust, Safety &amp; Funnel Console
            </p>
            <p className="text-xs sm:text-sm text-ink-muted">
              View the moderation queue and 8-stage meet-through funnel.
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          onClick={() => loginAs("mod@demo.invalid")}
          disabled={loading !== null}
        >
          {loading === "mod@demo.invalid" ? "Opening..." : "Open Safety & Funnel View →"}
        </Button>
      </div>

      {/* Compact 2x2 Walkthrough Grid */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-ink-muted">
          4 things to try in 60 seconds
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {WALKTHROUGH_STEPS.map((s) => (
            <div
              key={s.num}
              className="rounded-2xl border border-border bg-surface p-4 space-y-1"
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-semibold text-accent">{s.num}</span>
                <h3 className="text-base font-semibold text-ink">{s.title}</h3>
              </div>
              <p className="text-sm text-ink-muted leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
