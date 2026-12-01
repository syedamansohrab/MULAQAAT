import Link from "next/link";
import { ShieldCheck, Sparkles, Clock, EyeOff, MapPin, ArrowRight } from "lucide-react";
import { COPY } from "@/copy/en";
import { Badge, Card } from "@/components/ui/primitives";

export default function LandingPage() {
  const pillars = [
    {
      icon: Sparkles,
      title: "Today's Three",
      desc: "At most 3 explained introductions a day at 7 PM IST — each with 'why you two' reasons.",
    },
    {
      icon: ShieldCheck,
      title: "Enforced intent",
      desc: "You only meet people whose dating intent and timeline are compatible with yours.",
    },
    {
      icon: Clock,
      title: "No ghosting by design",
      desc: "Max 3 active chats, a gentle 48h nudge, 72h rest, and one-tap kind exits.",
    },
    {
      icon: EyeOff,
      title: "Privacy shields",
      desc: "Hide your profile from your company or college domain symmetrically — neither sees the other.",
    },
    {
      icon: MapPin,
      title: "Plan a safe first meet",
      desc: "Propose 2 time slots at a public café, share an expiring safety link with a friend, and check in privately.",
    },
  ];

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:py-16 space-y-12">
      <header className="flex items-center justify-between">
        <span className="font-serif text-3xl text-ink">{COPY.brand.name}</span>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-xl px-4 py-2.5 min-h-[44px] text-sm font-medium text-ink-muted hover:text-ink"
          >
            Log in
          </Link>
          <Link
            href="/demo"
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 min-h-[44px] text-sm font-medium text-accent-fg hover:opacity-90"
          >
            Try demo in 30s <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      <section className="space-y-6 max-w-2xl">
        <Badge tone="accent">{COPY.brand.tagline}</Badge>
        <h1 className="font-serif text-4xl sm:text-5xl leading-tight text-ink">
          {COPY.brand.promise}
        </h1>
        <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
          {COPY.brand.subpromise}
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/demo"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 min-h-[44px] text-sm font-medium text-accent-fg hover:opacity-90"
          >
            Try the demo in 30 seconds <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/signup"
            className="inline-flex items-center justify-center rounded-xl border border-border bg-surface px-6 py-3 min-h-[44px] text-sm font-medium text-ink hover:bg-surface-muted"
          >
            Create an account
          </Link>
        </div>
      </section>

      <section aria-label="Core differentiators" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pillars.map((p) => {
          const Icon = p.icon;
          return (
            <Card key={p.title} className="space-y-2.5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="font-semibold text-base text-ink">{p.title}</h2>
              <p className="text-sm text-ink-muted leading-relaxed">{p.desc}</p>
            </Card>
          );
        })}
      </section>
    </main>
  );
}
