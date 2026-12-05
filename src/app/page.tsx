import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Clock,
  Coffee,
  Heart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { generateAvatarDataUri } from "@/domain/avatars";
import { Badge, Card } from "@/components/ui/primitives";

export default function LandingPage() {
  const ananyaAvatar = generateAvatarDataUri("eval-a-ananya", 0);
  const rohitAvatar = generateAvatarDataUri("eval-b-rohit", 1);

  const howItWorks = [
    {
      icon: Sparkles,
      title: "Only 3 matches a day",
      desc: "Calm, curated introductions at 7:00 PM — with clear reasons why you two might click.",
    },
    {
      icon: ShieldCheck,
      title: "Same page from day one",
      desc: "Only meet people looking for what you're looking for, and automatically hide from coworkers.",
    },
    {
      icon: Clock,
      title: "No ghosting, ever",
      desc: "Capped at 3 active chats so nobody gets ghosted, with gentle nudges and one-tap kind goodbyes.",
    },
  ];

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:py-10 space-y-10">
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-serif text-2xl sm:text-3xl text-ink whitespace-nowrap">
            Mulaqaat
          </span>
          <span className="hidden sm:inline-flex">
            <Badge tone="accent">Trust-first dating</Badge>
          </span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            href="/login"
            className="whitespace-nowrap rounded-full px-3.5 sm:px-4 py-2 min-h-[42px] inline-flex items-center text-sm sm:text-base font-medium text-ink-muted hover:text-ink"
          >
            Log in
          </Link>
          <Link
            href="/demo"
            className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#E65372] to-[#F27B73] px-4 sm:px-5 py-2 min-h-[42px] text-sm sm:text-base font-medium text-white shadow-sm hover:brightness-105 transition"
          >
            <span className="sm:hidden">Demo</span>
            <span className="hidden sm:inline">30-Second Demo</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Spacious Centered Hero */}
      <section className="text-center space-y-4 sm:space-y-5 max-w-3xl mx-auto relative pt-2">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 h-48 w-96 rounded-full bg-rose-300/25 blur-3xl -z-10"
        />
        {/* Ultra-minimal margin hearts (desktop only, never over text) */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute inset-y-0 -left-10 w-10 -z-10"
        >
          <Heart className="w-4 h-4 text-accent/20 fill-current animate-heart-drift absolute top-10 left-2" />
          <Heart
            className="w-3.5 h-3.5 text-accent/15 fill-current animate-heart-drift absolute top-44 left-5"
            style={{ animationDelay: "2s" }}
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute inset-y-0 -right-10 w-10 -z-10"
        >
          <Heart
            className="w-3.5 h-3.5 text-accent/15 fill-current animate-heart-drift absolute top-16 right-4"
            style={{ animationDelay: "1s" }}
          />
          <Heart
            className="w-4 h-4 text-accent/20 fill-current animate-heart-drift absolute top-52 right-1"
            style={{ animationDelay: "3s" }}
          />
        </div>
        <Badge tone="accent">Fewer matches. Real coffee dates.</Badge>
        <h1 className="font-serif text-3xl sm:text-5xl leading-[1.12] text-ink">
          Three thoughtful introductions a day. Real coffee dates, no endless swiping.
        </h1>
        <p className="text-base sm:text-lg text-ink-muted leading-relaxed max-w-2xl mx-auto">
          Built for young Indian professionals who want meaningful conversations that actually turn into safe first meetings.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            href="/demo"
            className="whitespace-nowrap inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E65372] to-[#F27B73] px-7 py-3 min-h-[48px] text-base font-medium text-white shadow-[0_10px_25px_-6px_rgba(230,83,114,0.5)] hover:brightness-105 hover:-translate-y-0.5 transition-all"
          >
            Try the 30-Second Demo <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/signup"
            className="whitespace-nowrap inline-flex items-center justify-center rounded-full border border-border bg-surface px-6 py-3 min-h-[48px] text-base font-medium text-ink hover:bg-surface-muted transition"
          >
            Create an Account
          </Link>
        </div>

        {/* Cute Mini Visual Preview Card */}
        <div className="pt-3 animate-gentle-float">
          <Card className="max-w-md mx-auto text-left space-y-3 bg-surface/95">
            <div className="flex items-center justify-between">
              <div className="flex items-center -space-x-3">
                <Image
                  src={ananyaAvatar}
                  alt="Ananya"
                  width={48}
                  height={48}
                  unoptimized
                  className="rounded-full border-2 border-white ring-2 ring-rose-200"
                />
                <Image
                  src={rohitAvatar}
                  alt="Rohit"
                  width={48}
                  height={48}
                  unoptimized
                  className="rounded-full border-2 border-white ring-2 ring-rose-200"
                />
              </div>
              <Badge tone="success">
                <Coffee className="w-3.5 h-3.5" /> Coffee Date Planned
              </Badge>
            </div>
            <div>
              <p className="font-serif text-xl text-ink flex items-center gap-1.5">
                Ananya &amp; Rohit <Heart className="w-4 h-4 text-accent fill-current" />
              </p>
              <p className="text-sm text-ink-muted">
                Coffee at Third Wave, Indiranagar · Safety link shared with Ananya&apos;s sister
              </p>
            </div>
          </Card>
        </div>
      </section>

      {/* 3-Card How Mulaqaat Works */}
      <section aria-label="How Mulaqaat Works" className="space-y-6">
        <h2 className="font-serif text-3xl text-center text-ink">How Mulaqaat Works</h2>
        <div className="grid gap-5 sm:grid-cols-3">
          {howItWorks.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="space-y-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-xl text-ink">{item.title}</h3>
                <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                  {item.desc}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="text-center pb-4">
        <Link
          href="/demo"
          className="inline-flex items-center gap-2 rounded-full bg-surface border border-border px-5 sm:px-6 py-3 min-h-[46px] text-sm sm:text-base font-medium text-ink hover:bg-accent-soft/50 transition whitespace-nowrap"
        >
          See Ananya &amp; Rohit match in 30s <ArrowRight className="w-4 h-4 text-accent shrink-0" />
        </Link>
      </section>
    </main>
  );
}
