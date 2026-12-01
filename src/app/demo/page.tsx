"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Shield, Sparkles, UserCheck } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui/primitives";

export default function DemoGuidePage() {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loginAs(account: "eval.a@demo.invalid" | "eval.b@demo.invalid" | "mod@demo.invalid") {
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
      <div className="flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
          <ArrowLeft className="w-4 h-4" /> Back to home
        </Link>
        <Badge tone="accent">Evaluator Guide (3 min)</Badge>
      </div>

      <section className="space-y-3">
        <h1 className="font-serif text-3xl sm:text-4xl text-ink">
          Try Mulaqaat in 30 seconds
        </h1>
        <p className="text-sm sm:text-base text-ink-muted">
          All demo profiles use illustrated avatars and are clearly labelled <strong>(Demo)</strong>.
          Demo personas reply automatically in chat so a single evaluator can walk through the entire journey alone.
        </p>
      </section>

      {error && (
        <div className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Sparkles className="w-4 h-4" />
            </div>
            <h2 className="font-semibold text-ink">Evaluator A (Ananya)</h2>
            <p className="text-xs text-ink-muted">
              Pre-seeded Today&apos;s Three with an instant mutual match + active chat.
            </p>
          </div>
          <Button
            onClick={() => loginAs("eval.a@demo.invalid")}
            disabled={loading !== null}
            className="w-full"
          >
            {loading === "eval.a@demo.invalid" ? "Signing in..." : "Enter as Evaluator A"}
          </Button>
        </Card>

        <Card className="flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-surface-muted text-ink">
              <UserCheck className="w-4 h-4" />
            </div>
            <h2 className="font-semibold text-ink">Evaluator B (Rohit)</h2>
            <p className="text-xs text-ink-muted">
              Counterpart account for testing two-sided behaviour in a second window.
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={() => loginAs("eval.b@demo.invalid")}
            disabled={loading !== null}
            className="w-full"
          >
            {loading === "eval.b@demo.invalid" ? "Signing in..." : "Enter as Evaluator B"}
          </Button>
        </Card>

        <Card className="flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-success">
              <Shield className="w-4 h-4" />
            </div>
            <h2 className="font-semibold text-ink">Moderator</h2>
            <p className="text-xs text-ink-muted">
              Role-guarded moderation queue, audit log, and north-star funnel metrics.
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={() => loginAs("mod@demo.invalid")}
            disabled={loading !== null}
            className="w-full"
          >
            {loading === "mod@demo.invalid" ? "Signing in..." : "Enter as Moderator"}
          </Button>
        </Card>
      </div>

      <Card className="space-y-3">
        <h2 className="font-semibold text-ink">What to try in 3 minutes</h2>
        <ul className="space-y-2 text-sm text-ink-muted">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
            <span>
              <strong>Today&apos;s Three:</strong> Sign in as Evaluator A, read the &quot;Why you two&quot; reasons, and tap <em>Interested</em> on Rohit to trigger an instant mutual conversation.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
            <span>
              <strong>Scam-pattern guard &amp; Demo Persona:</strong> Send a normal message to get a labelled Demo Persona reply, or try sending a phone number / UPI ID in the first 5 messages to see the safety guard.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
            <span>
              <strong>Anti-ghosting Time Travel:</strong> Inside a chat, use the Demo Time-Travel bar (+48h / +72h) to see the gentle nudge, resting state (slot freed), and 1-tap revive.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
            <span>
              <strong>Plan a First Meet:</strong> Propose 2 time slots at a public café and open the expiring Trusted-Contact share link.
            </span>
          </li>
        </ul>
      </Card>
    </main>
  );
}
