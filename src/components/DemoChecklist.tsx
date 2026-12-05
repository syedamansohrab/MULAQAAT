"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Circle, Sparkles } from "lucide-react";

export type DemoStepKey = "matched" | "testedGuard" | "triedTimeTravel" | "plannedMeet";

const STORAGE_KEY = "mulaqaat_demo_checklist_v1";

export function markDemoStepDone(step: DemoStepKey) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const current = raw ? (JSON.parse(raw) as Partial<Record<DemoStepKey, boolean>>) : {};
    if (!current[step]) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, [step]: true }));
      window.dispatchEvent(new Event("mulaqaat-checklist-updated"));
    }
  } catch {
    // Ignore storage errors
  }
}

const STEPS: { key: DemoStepKey; label: string }[] = [
  { key: "matched", label: "1. Match with Rohit" },
  { key: "testedGuard", label: "2. Test Phone Guard" },
  { key: "triedTimeTravel", label: "3. Try Time-Travel" },
  { key: "plannedMeet", label: "4. Plan a Coffee Date" },
];

export function DemoChecklist() {
  const [done, setDone] = useState<Partial<Record<DemoStepKey, boolean>>>({});

  useEffect(() => {
    function sync() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) setDone(JSON.parse(raw));
      } catch {
        // Ignore
      }
    }
    sync();
    window.addEventListener("mulaqaat-checklist-updated", sync);
    return () => window.removeEventListener("mulaqaat-checklist-updated", sync);
  }, []);

  const completedCount = STEPS.filter((s) => done[s.key]).length;

  return (
    <div className="rounded-2xl border border-border bg-surface/95 px-4 py-3 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-accent">
          <Sparkles className="w-4 h-4" /> Demo Checklist ({completedCount}/4 explored)
        </span>
        <span className="text-xs text-ink-muted">Ticks off automatically as you explore</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {STEPS.map((s) => {
          const isDone = Boolean(done[s.key]);
          return (
            <div
              key={s.key}
              className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium border ${
                isDone
                  ? "bg-emerald-50 border-emerald-200 text-success"
                  : "bg-surface-muted/60 border-border text-ink-muted"
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-success" />
              ) : (
                <Circle className="w-3.5 h-3.5 shrink-0 opacity-50" />
              )}
              <span className="truncate">{s.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
