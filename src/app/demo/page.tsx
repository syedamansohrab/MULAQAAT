"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Shield } from "lucide-react";
import { generateAvatarDataUri } from "@/domain/avatars";
import { Avatar, Badge, Button, Card } from "@/components/ui/primitives";

const WALKTHROUGH_STEPS = [
  {
    num: "01",
    title: "Today's Three",
    desc: "Enter as Ananya, read 'Why you two', and tap Interested on Rohit for an instant mutual.",
  },
  {
    num: "02",
    title: "Scam-Pattern Guard",
    desc: "Chat with a Demo Persona, or try sending a phone number in the first 5 messages.",
  },
  {
    num: "03",
    title: "Anti-Ghosting Clock",
    desc: "Open the Sliders drawer in chat to fast-forward +49h (Nudge) and +73h (Rest).",
  },
  {
    num: "04",
    title: "Plan a First Meet",
    desc: "Propose 2 café slots and open the expiring Trusted-Contact safety link.",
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
      setResetMsg("Demo data reset! Ananya, Rohit, and Moderator are back to a fresh state.");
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
    <main className="mx-auto max-w-3xl px-4 py-10 space-y-8 relative">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="w-4 h-4" /> Back to home
        </Link>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={handleResetDemo}
            disabled={resetting}
            className="min-h-[38px] py-1.5 px-3 text-xs"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${resetting ? "animate-spin" : ""}`} />
            {resetting ? "Resetting..." : "Reset Demo Data"}
          </Button>
          <Badge tone="accent">Evaluator Guide · 3 min</Badge>
        </div>
      </div>

      {resetMsg && (
        <div className="animate-pop-in rounded-2xl border border-success/40 bg-emerald-500/10 p-3.5 text-sm text-success">
          {resetMsg}
        </div>
      )}

      <section className="space-y-3 max-w-xl">
        <h1 className="font-serif text-4xl sm:text-5xl text-ink leading-tight">
          Try Mulaqaat in 30 seconds
        </h1>
        <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
          All demo profiles are clearly labelled <strong>(Demo)</strong>. Demo personas reply
          automatically in chat so a single evaluator can experience the full journey alone.
        </p>
      </section>

      {error && (
        <div className="rounded-2xl border border-danger/30 bg-danger/10 p-3.5 text-sm text-danger">
          {error}
        </div>
      )}

      {/* Two Visual Hero Dating Personas */}
      <div className="grid gap-5 sm:grid-cols-2">
        <Card className="flex flex-col justify-between space-y-5 border-rose-200/20 relative overflow-hidden">
          <div className="flex items-start gap-4">
            <Avatar src={ananyaAvatar} alt="Ananya" size={64} rounded="full" />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="font-serif text-2xl text-ink">Ananya, 26</h2>
                <Badge tone="accent">Recommended</Badge>
              </div>
              <p className="text-xs font-medium text-accent">
                Bengaluru · Filter coffee &amp; Cubbon Park walks
              </p>
              <p className="text-xs text-ink-muted leading-relaxed pt-1">
                Pre-seeded Today&apos;s Three with an instant mutual match and an active chat.
              </p>
            </div>
          </div>
          <Button
            onClick={() => loginAs("eval.a@demo.invalid")}
            disabled={loading !== null}
            className="w-full"
          >
            {loading === "eval.a@demo.invalid" ? "Signing in..." : "Enter as Ananya (Evaluator A)"}
          </Button>
        </Card>

        <Card className="flex flex-col justify-between space-y-5">
          <div className="flex items-start gap-4">
            <Avatar src={rohitAvatar} alt="Rohit" size={64} rounded="full" />
            <div className="space-y-1">
              <h2 className="font-serif text-2xl text-ink">Rohit, 28</h2>
              <p className="text-xs font-medium text-ink-muted">
                Bengaluru · Indie playlists &amp; weekend runs
              </p>
              <p className="text-xs text-ink-muted leading-relaxed pt-1">
                Counterpart account for testing two-sided behaviour in a second window.
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            onClick={() => loginAs("eval.b@demo.invalid")}
            disabled={loading !== null}
            className="w-full"
          >
            {loading === "eval.b@demo.invalid" ? "Signing in..." : "Enter as Rohit (Evaluator B)"}
          </Button>
        </Card>
      </div>

      {/* Demoted Secondary Moderator Utility Bar */}
      <div className="rounded-2xl border border-border bg-surface/60 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-success">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-medium text-ink">Moderator &amp; Funnel Console</p>
            <p className="text-xs text-ink-muted">
              Inspect trust &amp; safety queue, audit log, and north-star metrics.
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          onClick={() => loginAs("mod@demo.invalid")}
          disabled={loading !== null}
        >
          {loading === "mod@demo.invalid" ? "Signing in..." : "Open Moderator View →"}
        </Button>
      </div>

      {/* Compact 2x2 Walkthrough Grid */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Quick 3-Minute Walkthrough
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {WALKTHROUGH_STEPS.map((s) => (
            <div
              key={s.num}
              className="rounded-2xl border border-border bg-surface/70 p-4 space-y-1"
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-accent">{s.num}</span>
                <h3 className="text-sm font-semibold text-ink">{s.title}</h3>
              </div>
              <p className="text-xs text-ink-muted leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
