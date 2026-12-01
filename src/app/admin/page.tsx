"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, BarChart3 } from "lucide-react";
import { AppHeader, Badge, Button, Card } from "@/components/ui/primitives";

interface ReportItem {
  id: string;
  reason: string;
  details: string | null;
  status: string;
  createdAt: string;
}

export default function AdminPage() {
  const router = useRouter();
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [funnel, setFunnel] = useState<Record<string, number>>({});
  const [meetThroughRate, setMeetThroughRate] = useState(0);
  const [forbidden, setForbidden] = useState(false);

  const loadAdmin = useCallback(async () => {
    const [qRes, mRes] = await Promise.all([
      fetch("/api/admin/queue"),
      fetch("/api/admin/metrics"),
    ]);
    if (qRes.status === 401) {
      router.push("/login");
      return;
    }
    if (qRes.status === 403) {
      setForbidden(true);
      return;
    }
    const qData = await qRes.json();
    const mData = await mRes.json();
    setReports(qData.reports ?? []);
    setFunnel(mData.funnel ?? {});
    setMeetThroughRate(mData.meetThroughRatePercent ?? 0);
  }, [router]);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  async function resolveReport(reportId: string, decision: "resolved" | "dismissed") {
    await fetch("/api/admin/queue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reportId, decision, note: `Reviewed by moderator (${decision})` }),
    });
    await loadAdmin();
  }

  if (forbidden) {
    return (
      <>
        <AppHeader />
        <main className="mx-auto max-w-xl px-4 py-12">
          <Card>
            <h1 className="font-semibold text-ink">Moderator access required</h1>
            <p className="text-sm text-ink-muted mt-1">
              Sign in as the Moderator demo account from /demo to view the moderation queue and funnel metrics.
            </p>
          </Card>
        </main>
      </>
    );
  }

  return (
    <>
      <AppHeader isModerator />
      <main className="mx-auto max-w-4xl px-4 py-8 space-y-6">
        <h1 className="font-serif text-3xl text-ink">Moderator Console &amp; Funnel</h1>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-ink flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-accent" /> North-Star Funnel
            </h2>
            <Badge tone="success">Meet-through rate: {meetThroughRate}%</Badge>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.entries(funnel).map(([k, v]) => (
              <div key={k} className="rounded-xl border border-border p-3 bg-canvas">
                <p className="text-xs text-ink-muted">{k.replaceAll("_", " ")}</p>
                <p className="text-2xl font-semibold text-ink mt-1">{v}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="font-semibold text-ink flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-accent" /> Moderation Queue
          </h2>
          {reports.length === 0 ? (
            <p className="text-sm text-ink-muted">No open reports.</p>
          ) : (
            <div className="space-y-3">
              {reports.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-border p-3.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-ink">{r.reason}</span>
                      <Badge tone={r.status === "open" ? "warning" : "neutral"}>
                        {r.status}
                      </Badge>
                    </div>
                    {r.details && <p className="text-xs text-ink-muted mt-1">{r.details}</p>}
                  </div>
                  {r.status === "open" && (
                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => resolveReport(r.id, "dismissed")}
                      >
                        Dismiss
                      </Button>
                      <Button onClick={() => resolveReport(r.id, "resolved")}>
                        Resolve
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </main>
    </>
  );
}
