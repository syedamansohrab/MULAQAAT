"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Card } from "@/components/ui/primitives";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Login failed");
        return;
      }
      if (data.role === "moderator") {
        router.push("/admin");
      } else if (!data.onboarded) {
        router.push("/onboarding");
      } else {
        router.push("/today");
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-14 space-y-6">
      <div className="space-y-1">
        <Link href="/" className="font-serif text-3xl text-ink">
          Mulaqaat
        </Link>
        <p className="text-sm text-ink-muted">Welcome back. Calm, intentional dating.</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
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
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 min-h-[44px] text-sm"
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Signing in..." : "Log in"}
          </Button>
        </form>
      </Card>

      <div className="text-center text-sm text-ink-muted space-y-2">
        <p>
          New here?{" "}
          <Link href="/signup" className="text-accent font-medium hover:underline">
            Create an account
          </Link>
        </p>
        <p>
          Evaluating the prototype?{" "}
          <Link href="/demo" className="text-accent font-medium hover:underline">
            Use 1-click Demo Login
          </Link>
        </p>
      </div>
    </main>
  );
}
