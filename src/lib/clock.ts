/**
 * Central clock helper (FR-H3).
 * Never use Date.now() directly in domain/lifecycle code so demo time-travel and tests work.
 */

export function getNow(offsetHours = 0): Date {
  const base = Date.now();
  return new Date(base + offsetHours * 60 * 60 * 1000);
}

export function getIstDateString(date: Date): string {
  const istMs = date.getTime() + 5.5 * 60 * 60 * 1000;
  return new Date(istMs).toISOString().slice(0, 10);
}

export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true";
}
