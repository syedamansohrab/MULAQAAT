"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, EyeOff, LogOut, Trash2 } from "lucide-react";
import { AppHeader, Button, Card } from "@/components/ui/primitives";

export default function SettingsPage() {
  const router = useRouter();
  const [hiddenDomains, setHiddenDomains] = useState<string[]>([]);
  const [domainInput, setDomainInput] = useState("");
  const [isPaused, setIsPaused] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/me/privacy")
      .then(async (res) => {
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        setHiddenDomains(data.hiddenDomains ?? []);
        setIsPaused(Boolean(data.isPaused));
      })
      .catch(() => {});
  }, [router]);

  async function savePrivacy(nextDomains: string[], nextPaused: boolean) {
    await fetch("/api/me/privacy", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hiddenDomains: nextDomains, isPaused: nextPaused }),
    });
    setStatus("Privacy settings updated.");
  }

  async function exportData() {
    const res = await fetch("/api/me/export");
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mulaqaat-my-data.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function logoutEverywhere() {
    await fetch("/api/auth/logout-all", { method: "POST" });
    router.push("/login");
  }

  async function requestDelete() {
    const res = await fetch("/api/me/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "request" }),
    });
    const data = await res.json();
    if (res.ok) {
      router.push("/login");
    } else {
      setStatus(data.error ?? "Password required to delete non-demo accounts.");
    }
  }

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-2xl px-4 py-8 space-y-6">
        <h1 className="font-serif text-3xl text-ink">Settings &amp; Privacy</h1>

        {status && (
          <div className="rounded-xl bg-accent-soft p-3 text-sm text-accent">{status}</div>
        )}

        <Card className="space-y-4">
          <div className="flex items-center gap-2 font-semibold text-ink">
            <EyeOff className="w-4 h-4 text-accent" />
            <span>Privacy Shields &amp; Pause</span>
          </div>
          <div className="flex gap-2">
            <input
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              placeholder="Hide from domain (e.g. tcs.com)"
              className="flex-1 rounded-xl border border-border bg-canvas px-3 py-2 min-h-[44px] text-sm"
            />
            <Button
              variant="secondary"
              onClick={() => {
                const clean = domainInput.trim().toLowerCase().replace(/^@/, "");
                if (clean && !hiddenDomains.includes(clean)) {
                  const next = [...hiddenDomains, clean];
                  setHiddenDomains(next);
                  setDomainInput("");
                  savePrivacy(next, isPaused);
                }
              }}
            >
              Add
            </Button>
          </div>
          {hiddenDomains.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {hiddenDomains.map((d) => (
                <button
                  key={d}
                  onClick={() => {
                    const next = hiddenDomains.filter((x) => x !== d);
                    setHiddenDomains(next);
                    savePrivacy(next, isPaused);
                  }}
                  className="rounded-full bg-surface-muted px-3 py-1 text-xs"
                >
                  {d} ×
                </button>
              ))}
            </div>
          )}
          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={isPaused}
              onChange={(e) => {
                setIsPaused(e.target.checked);
                savePrivacy(hiddenDomains, e.target.checked);
              }}
              className="h-4 w-4 accent-accent"
            />
            <span>Pause my profile (no new Today&apos;s Three introductions)</span>
          </label>
        </Card>

        <Card className="space-y-3">
          <h2 className="font-semibold text-ink">Your data &amp; sessions (DPDP Act)</h2>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={exportData}>
              <Download className="w-4 h-4" /> Export my data (JSON)
            </Button>
            <Button variant="secondary" onClick={logoutEverywhere}>
              <LogOut className="w-4 h-4" /> Log out everywhere
            </Button>
            <Button variant="danger" onClick={requestDelete}>
              <Trash2 className="w-4 h-4" /> Delete account (48h cooldown)
            </Button>
          </div>
        </Card>
      </main>
    </>
  );
}
