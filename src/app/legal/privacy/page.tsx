import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/primitives";

export default function PrivacyNoticePage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft className="w-4 h-4" /> Home
      </Link>
      <h1 className="font-serif text-3xl text-ink">Privacy Notice (Prototype)</h1>
      <Card className="space-y-4 text-sm text-ink-muted leading-relaxed">
        <p className="text-xs italic">
          Note: Mulaqaat is a prototype designed for compliance with India&apos;s DPDP Act 2023 / DPDP Rules 2025; legal counsel review is required before a public launch.
        </p>
        <h2 className="font-semibold text-ink">1. Data minimisation &amp; purpose</h2>
        <p>
          We collect only what is needed for Today&apos;s Three introductions, anti-ghosting chat, and meeting safety: your email, first name, age (18+ verified; under-18 DOBs are rejected and never stored), city, role, intent, values answers, and privacy shields. We never collect Aadhaar or precise GPS history.
        </p>
        <h2 className="font-semibold text-ink">2. No E2EE in v1 (disclosed)</h2>
        <p>
          Messages are encrypted in transit (TLS) and stored on our servers so our scam-pattern guard and abuse-reporting tools can protect members.
        </p>
        <h2 className="font-semibold text-ink">3. Your rights</h2>
        <p>
          You can export your data as JSON or request account deletion (with a 48-hour cancelable cooldown) anytime in Settings.
        </p>
      </Card>
    </main>
  );
}
