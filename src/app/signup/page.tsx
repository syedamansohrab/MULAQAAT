"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Card } from "@/components/ui/primitives";

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState<"form" | "otp">("form");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [dob, setDob] = useState("");
  const [terms, setTerms] = useState(false);
  const [matchingConsent, setMatchingConsent] = useState(false);
  const [otp, setOtp] = useState("");
  const [devPreviewCode, setDevPreviewCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          dob,
          consents: { termsAndPrivacy: terms, profileMatching: matchingConsent },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Signup failed");
        return;
      }
      if (data.devPreviewCode) setDevPreviewCode(data.devPreviewCode);
      setStep("otp");
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: otp }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Verification failed");
        return;
      }
      router.push("/onboarding");
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-12 space-y-6">
      <div className="space-y-1">
        <Link href="/" className="font-serif text-3xl text-ink">
          Mulaqaat
        </Link>
        <p className="text-sm text-ink-muted">
          18+ only · Explicit consent · Zero spam
        </p>
      </div>

      <Card>
        {step === "form" ? (
          <form onSubmit={handleSignup} className="space-y-4">
            {error && (
              <div className="rounded-xl bg-danger/10 p-3 text-sm text-danger">{error}</div>
            )}
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium text-ink">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 min-h-[44px] text-sm"
                placeholder="you@company.in"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="password" className="text-sm font-medium text-ink">
                Password (10+ characters)
              </label>
              <input
                id="password"
                type="password"
                minLength={10}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 min-h-[44px] text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="dob" className="text-sm font-medium text-ink">
                Date of birth (18+ age gate)
              </label>
              <input
                id="dob"
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 min-h-[44px] text-sm"
              />
            </div>
            <div className="space-y-2.5 pt-1 text-xs text-ink-muted">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={terms}
                  onChange={(e) => setTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-accent"
                  required
                />
                <span>
                  I accept the{" "}
                  <Link href="/legal/terms" className="underline">
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link href="/legal/privacy" className="underline">
                    Privacy Notice
                  </Link>
                  .
                </span>
              </label>
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={matchingConsent}
                  onChange={(e) => setMatchingConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-accent"
                  required
                />
                <span>
                  I consent to processing my profile, intent, and values cards for Today&apos;s Three introductions (withdrawable anytime in Settings).
                </span>
              </label>
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Sending code..." : "Continue"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="space-y-4">
            <h2 className="font-semibold text-ink">Enter your 6-digit code</h2>
            {devPreviewCode && (
              <div className="rounded-xl bg-accent-soft p-3 text-xs text-accent">
                Demo mode OTP preview: <strong>{devPreviewCode}</strong>
              </div>
            )}
            {error && (
              <div className="rounded-xl bg-danger/10 p-3 text-sm text-danger">{error}</div>
            )}
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="123456"
              className="w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 min-h-[44px] text-center text-lg tracking-widest"
            />
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Verifying..." : "Verify & continue"}
            </Button>
          </form>
        )}
      </Card>
    </main>
  );
}
