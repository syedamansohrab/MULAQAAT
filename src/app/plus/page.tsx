"use client";

import { useState } from "react";
import { Check, Coffee, Crown } from "lucide-react";
import { AppHeader, Badge, Button, Card } from "@/components/ui/primitives";

export default function PlusPage() {
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function activatePlus() {
    setLoading(true);
    setStatus(null);
    const res = await fetch("/api/billing/checkout", { method: "POST" });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      setStatus("Mulaqaat Plus activated for 30 days (6 active conversation slots)!");
    } else {
      setStatus(data.error ?? "Checkout failed");
    }
  }

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 space-y-6">
        <div className="space-y-2">
          <Badge tone="accent">Transparent · No auto-renew</Badge>
          <h1 className="font-serif text-3xl text-ink">Mulaqaat Plus</h1>
          <p className="text-sm text-ink-muted">
            Safety, blocking, reporting, and Today&apos;s Three are always free. Plus is for when you have more great conversations than slots.
          </p>
        </div>

        {status && (
          <div className="rounded-xl border border-success/40 bg-emerald-500/10 p-3 text-sm text-success">
            {status}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-lg text-ink">Free</h2>
              <Badge>₹0 forever</Badge>
            </div>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-success" /> Today&apos;s Three introductions
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-success" /> 3 active conversation slots
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-success" /> All safety, privacy &amp; meet-plan tools
              </li>
            </ul>
          </Card>

          <Card className="border-accent/50 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-lg text-ink flex items-center gap-1.5">
                <Crown className="w-4 h-4 text-accent" /> Plus 30-Day Pass
              </h2>
              <Badge tone="accent">₹149 incl. GST</Badge>
            </div>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-success" /> 6 active conversation slots
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-success" /> No auto-renew, no subscription trap
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-success" /> Tax-inclusive UPI checkout (Test Mode)
              </li>
            </ul>
            <Button onClick={activatePlus} disabled={loading} className="w-full">
              {loading ? "Processing..." : "Get 30-day pass (₹149)"}
            </Button>
          </Card>
        </div>

        <Card className="space-y-2 bg-surface-muted/60">
          <div className="flex items-center gap-2 font-semibold text-ink">
            <Coffee className="w-4 h-4 text-accent" />
            <span>Partner Cafés (Coming Soon — B2B2C Outcome Revenue)</span>
          </div>
          <p className="text-sm text-ink-muted">
            When you plan a first meet at partner cafés (e.g. Third Wave, Araku, Matteo), you&apos;ll unlock a curated two-coffee offer — aligning our revenue directly with real meetings.
          </p>
        </Card>
      </main>
    </>
  );
}
