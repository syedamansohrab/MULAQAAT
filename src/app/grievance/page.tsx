"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { COPY } from "@/copy/en";
import { Button, Card } from "@/components/ui/primitives";

export default function GrievancePage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft className="w-4 h-4" /> Home
      </Link>
      <h1 className="font-serif text-3xl text-ink">Grievance Officer (IT Rules 2021)</h1>
      <Card className="space-y-3 text-sm text-ink-muted">
        <p>
          <strong>Grievance Officer:</strong> Meera Nair (Prototype Designation) · Bengaluru, India
        </p>
        <p>
          <strong>Email:</strong> grievance@mulaqaat.invalid · <strong>SLA:</strong> Acknowledged within 24 hours; resolved within 15 days (24 hours for urgent non-consensual imagery/impersonation takedowns).
        </p>
      </Card>

      <Card>
        {submitted ? (
          <div className="flex items-start gap-2.5 text-sm text-success">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <p>{COPY.safety.grievanceAck}</p>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
            className="space-y-4"
          >
            <h2 className="font-semibold text-ink">Submit a grievance</h2>
            <input
              type="email"
              required
              placeholder="Your email"
              className="w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 min-h-[44px] text-sm"
            />
            <textarea
              required
              rows={4}
              placeholder="Describe your concern..."
              className="w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm"
            />
            <Button type="submit">Submit grievance</Button>
          </form>
        )}
      </Card>
    </main>
  );
}
