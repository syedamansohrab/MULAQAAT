"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MessageCircle, Settings, ShieldCheck, Sparkles, LogOut, Crown } from "lucide-react";

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 min-h-[44px] text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
  const variants = {
    primary: "bg-accent text-accent-fg hover:opacity-90",
    secondary: "bg-surface-muted text-ink border border-border hover:bg-border/40",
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
      className={`rounded-2xl border border-border bg-surface p-5 shadow-sm ${className}`}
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
    success: "bg-emerald-500/10 text-success border-emerald-500/20",
    warning: "bg-amber-500/10 text-warning border-amber-500/20",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function AppHeader({ isModerator = false }: { isModerator?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();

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
    <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur">
      <div className="mx-auto max-w-4xl px-4 h-16 flex items-center justify-between gap-2">
        <Link href="/today" className="font-serif text-2xl tracking-tight text-ink">
          Mulaqaat
        </Link>
        <nav aria-label="Primary" className="flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 min-h-[44px] text-sm font-medium transition ${
                  active
                    ? "bg-accent-soft text-accent"
                    : "text-ink-muted hover:text-ink hover:bg-surface-muted"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
          <button
            onClick={handleLogout}
            aria-label="Log out"
            className="inline-flex items-center justify-center rounded-xl p-2 min-h-[44px] min-w-[44px] text-ink-muted hover:text-ink hover:bg-surface-muted"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </nav>
      </div>
    </header>
  );
}
