import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/primitives";

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft className="w-4 h-4" /> Home
      </Link>
      <h1 className="font-serif text-3xl text-ink">Terms &amp; Community Guidelines</h1>
      <Card className="space-y-4 text-sm text-ink-muted leading-relaxed">
        <p>1. You must be 18 years or older to create an account.</p>
        <p>2. Be honest about your intent. Harassment, impersonation, financial solicitation, or sharing non-consensual content results in immediate suspension.</p>
        <p>3. Mulaqaat Plus (₹149 / 30 days, tax-inclusive) is a non-auto-renewing pass with no hidden subscription traps.</p>
      </Card>
    </main>
  );
}
