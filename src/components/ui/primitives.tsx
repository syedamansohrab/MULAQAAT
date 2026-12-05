"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  MessageCircle,
  Settings,
  ShieldCheck,
  Sparkles,
  LogOut,
  Crown,
  X,
  HelpCircle,
  ChevronDown,
} from "lucide-react";

export function Avatar({
  src,
  alt,
  size = 48,
  rounded = "2xl",
  className = "",
}: {
  src: string;
  alt: string;
  size?: number;
  rounded?: "2xl" | "full";
  className?: string;
}) {
  const radius =
    rounded === "full"
      ? "rounded-full ring-4 ring-rose-200/80 shadow-sm"
      : "rounded-2xl";
  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      unoptimized
      className={`${radius} border border-border object-cover shrink-0 ${className}`}
    />
  );
}

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 min-h-[46px] text-sm sm:text-base font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]";
  const variants = {
    primary:
      "bg-gradient-to-r from-[#E65372] to-[#F27B73] text-white shadow-[0_8px_20px_-6px_rgba(230,83,114,0.45)] hover:brightness-105 hover:-translate-y-0.5",
    secondary:
      "bg-surface-muted text-ink border border-border hover:bg-accent-soft/60",
    ghost: "text-ink-muted hover:text-ink hover:bg-surface-muted",
    danger: "bg-danger text-white hover:opacity-90",
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-3xl border border-border bg-surface p-6 shadow-[0_10px_30px_-14px_rgba(230,83,114,0.16)] ${className}`}
    >
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "accent" | "success" | "warning";
}) {
  const tones = {
    neutral: "bg-surface-muted text-ink-muted border-border",
    accent: "bg-accent-soft text-accent border-accent/20",
    success: "bg-emerald-50 text-success border-emerald-200",
    warning: "bg-amber-50 text-warning border-amber-200",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs sm:text-sm font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2B1920]/40 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-pop-in w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-border bg-surface p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-2 min-h-[40px] min-w-[40px] text-ink-muted hover:bg-surface-muted"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const FAQ_ITEMS = [
  {
    q: "Why do I only get 3 matches a day?",
    a: "Endless swiping causes burnout. Three explained introductions at 7:00 PM IST keep discovery calm so you can focus on real conversations.",
  },
  {
    q: "How do I hide my profile from coworkers?",
    a: "Add your company or college domain (e.g. infosys.com) in Settings → Privacy Shields. It works both ways — neither of you will ever see the other.",
  },
  {
    q: "Why can't I send my phone number yet?",
    a: "To stop spam and early-chat scams, phone numbers, links, and UPI IDs unlock after 5 messages — or as soon as you both plan a Coffee Date.",
  },
  {
    q: "How does the Coffee Date safety link work?",
    a: "It creates a private, no-login card for a friend or parent showing only your first names, café, and time (zero chat history) and expires 2 hours after the meet.",
  },
];

export function AppHeader({ isModerator = false }: { isModerator?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [helpOpen, setHelpOpen] = React.useState(false);
  const [openFaqIdx, setOpenFaqIdx] = React.useState<number | null>(0);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  const navItems = [
    { href: "/today", label: "Today", icon: Sparkles },
    { href: "/chats", label: "Chats", icon: MessageCircle },
    { href: "/plus", label: "Plus", icon: Crown },
    { href: "/settings", label: "Settings", icon: Settings },
    ...(isModerator ? [{ href: "/admin", label: "Admin", icon: ShieldCheck }] : []),
  ];

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur">
        <div className="mx-auto max-w-4xl px-4 h-16 flex items-center justify-between gap-2">
          <Link href="/today" className="flex items-center gap-2.5">
            <span className="font-serif text-2xl sm:text-3xl tracking-tight text-ink">
              Mulaqaat
            </span>
            <span className="hidden sm:inline-block text-xs rounded-full bg-accent-soft text-accent px-2.5 py-0.5 font-medium">
              Trust-first
            </span>
          </Link>
          <nav aria-label="Primary" className="hidden sm:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 min-h-[44px] text-sm font-medium transition ${
                    active
                      ? "bg-accent-soft text-accent"
                      : "text-ink-muted hover:text-ink hover:bg-surface-muted"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <button
              onClick={() => setHelpOpen(true)}
              aria-label="Help and FAQ"
              title="Quick Help"
              className="inline-flex items-center justify-center rounded-full p-2.5 min-h-[44px] min-w-[44px] text-ink-muted hover:text-ink hover:bg-surface-muted"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
            <button
              onClick={handleLogout}
              aria-label="Log out"
              className="inline-flex items-center justify-center rounded-full p-2.5 min-h-[44px] min-w-[44px] text-ink-muted hover:text-ink hover:bg-surface-muted"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </nav>
          <div className="sm:hidden flex items-center gap-1">
            <button
              onClick={() => setHelpOpen(true)}
              aria-label="Help and FAQ"
              className="inline-flex items-center justify-center rounded-full p-2 min-h-[44px] min-w-[44px] text-ink-muted hover:text-ink"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
            <button
              onClick={handleLogout}
              aria-label="Log out"
              className="inline-flex items-center justify-center rounded-full p-2 min-h-[44px] min-w-[44px] text-ink-muted hover:text-ink"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <Modal open={helpOpen} onClose={() => setHelpOpen(false)} title="Quick Help">
        <div className="space-y-2.5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={item.q} className="rounded-2xl border border-border bg-canvas/70 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-2 p-3.5 text-left text-sm sm:text-base font-medium text-ink"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-ink-muted transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="px-3.5 pb-3.5 text-sm text-ink-muted leading-relaxed">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Modal>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="sm:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-surface/95 backdrop-blur px-2 py-1.5 flex items-center justify-around shadow-[0_-4px_20px_rgba(230,83,114,0.08)]"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl px-3 py-1.5 min-h-[44px] min-w-[56px] text-xs font-medium transition ${
                active ? "text-accent" : "text-ink-muted"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
