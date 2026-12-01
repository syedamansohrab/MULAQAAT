import Link from "next/link";
import Image from "next/image";
import {
  ShieldCheck,
  Sparkles,
  Clock,
  EyeOff,
  MapPin,
  ArrowRight,
  CheckCircle2,
  Heart,
} from "lucide-react";
import { COPY } from "@/copy/en";
import { generateAvatarDataUri } from "@/domain/avatars";
import { Badge, Card } from "@/components/ui/primitives";

export default function LandingPage() {
  const previewAvatar = generateAvatarDataUri("eval-b-rohit", 1);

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
    <main className="mx-auto max-w-5xl px-4 py-8 sm:py-14 space-y-16">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="font-serif text-3xl text-ink">{COPY.brand.name}</span>
          <Badge tone="neutral">Beta · India</Badge>
        </div>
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

      {/* Hero + Phone Preview */}
      <section className="grid gap-10 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <Badge tone="accent">{COPY.brand.tagline}</Badge>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.08] text-ink">
            {COPY.brand.promise}
          </h1>
          <p className="text-base sm:text-lg text-ink-muted leading-relaxed max-w-xl">
            {COPY.brand.subpromise}
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/demo"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 min-h-[44px] text-sm font-medium text-accent-fg hover:opacity-90 shadow-sm"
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

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border max-w-lg">
            <div>
              <p className="font-serif text-2xl text-ink">2 in 3</p>
              <p className="text-xs text-ink-muted">Indian app users never meet a match (YouGov)</p>
            </div>
            <div>
              <p className="font-serif text-2xl text-ink">75%</p>
              <p className="text-xs text-ink-muted">report seeing fake or AI profiles (McAfee)</p>
            </div>
            <div>
              <p className="font-serif text-2xl text-ink">3 / day</p>
              <p className="text-xs text-ink-muted">calm, explained intros at 7 PM IST</p>
            </div>
          </div>
        </div>

        {/* Realistic Phone Frame Preview */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="w-full max-w-[340px] rounded-[2.2rem] border-4 border-border bg-surface p-4 shadow-xl space-y-3.5">
            <div className="flex items-center justify-between text-[11px] text-ink-muted px-1">
              <span>Today&apos;s Three · 1 of 3</span>
              <span className="rounded-full bg-emerald-500/10 text-success px-2 py-0.5 font-medium">
                Serious dating
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Image
                src={previewAvatar}
                alt="Rohit preview portrait"
                width={56}
                height={56}
                unoptimized
                className="rounded-2xl border border-border"
              />
              <div>
                <p className="font-semibold text-ink">Rohit, 28</p>
                <p className="text-xs text-ink-muted">QA Lead · Bengaluru</p>
                <p className="text-[11px] text-accent mt-0.5">Moved for work · Batch &apos;22</p>
              </div>
            </div>

            <div className="rounded-xl bg-surface-muted/80 p-3 space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                Why you two
              </p>
              <p className="text-xs text-ink flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
                <span>You&apos;re both dating seriously (6–12 mo timeline).</span>
              </p>
              <p className="text-xs text-ink flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
                <span>Shared interest in Filter Coffee &amp; Books.</span>
              </p>
            </div>

            <div className="rounded-xl border border-border p-3 space-y-1">
              <p className="text-[11px] text-ink-muted">A Sunday well spent looks like</p>
              <p className="text-xs text-ink">
                &ldquo;Slow filter coffee, a long walk in Cubbon Park, and cooking dinner.&rdquo;
              </p>
            </div>

            <div className="flex gap-2 pt-1">
              <div className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent py-2.5 text-xs font-medium text-accent-fg">
                <Heart className="w-3.5 h-3.5" /> Interested
              </div>
              <div className="rounded-xl border border-border px-3 py-2.5 text-xs text-ink-muted">
                Not for me
              </div>
            </div>
          </div>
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
