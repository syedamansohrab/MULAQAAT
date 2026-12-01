import Link from "next/link";
import { ShieldAlert, ShieldCheck, ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/primitives";

export default function SafetyCenterPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft className="w-4 h-4" /> Home
      </Link>
      <h1 className="font-serif text-3xl text-ink">Safety Center</h1>
      <Card className="space-y-3 text-sm text-ink-muted">
        <div className="flex items-center gap-2 text-ink font-semibold">
          <ShieldCheck className="w-4 h-4 text-success" />
          <span>Built-in protections (always free)</span>
        </div>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Links, phone numbers, and UPI IDs are blocked in the first 5 messages.</li>
          <li>Our scam-pattern guard warns you about money requests, crypto/investment pitches, or urgent off-platform pushes.</li>
          <li>First meets are planned in public venues with an expiring Trusted-Contact share link.</li>
          <li>Blocking is immediate and symmetric; reporting attaches conversation context for moderators.</li>
        </ul>
      </Card>
      <Card className="space-y-3 text-sm text-ink-muted">
        <div className="flex items-center gap-2 text-ink font-semibold">
          <ShieldAlert className="w-4 h-4 text-danger" />
          <span>External resources (India)</span>
        </div>
        <p>
          If you experience online financial fraud or harassment, you can report it on the National Cyber Crime Reporting Portal (<strong>cybercrime.gov.in</strong>) or call the helpline <strong>1930</strong>. In an immediate physical emergency, call <strong>112</strong>.
        </p>
      </Card>
    </main>
  );
}
