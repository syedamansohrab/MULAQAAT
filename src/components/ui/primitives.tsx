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
  const radius = rounded === "full" ? "rounded-full ring-2 ring-rose-300/25" : "rounded-2xl";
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
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 min-h-[44px] text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]";
  const variants = {
    primary:
      "bg-gradient-to-r from-[#D96B52] to-[#C87D4B] text-white shadow-md shadow-rose-950/20 hover:brightness-105 hover:-translate-y-0.5",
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
      className={`rounded-3xl border border-border bg-surface p-5 sm:p-6 shadow-sm ${className}`}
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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-pop-in w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-border bg-surface p-5 sm:p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-base text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-2 min-h-[40px] min-w-[40px] text-ink-muted hover:bg-surface-muted"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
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
    <>
      <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur">
        <div className="mx-auto max-w-4xl px-4 h-16 flex items-center justify-between gap-2">
          <Link href="/today" className="flex items-center gap-2">
            <span className="font-serif text-2xl tracking-tight text-ink">Mulaqaat</span>
            <span className="hidden sm:inline-block text-[11px] rounded-full bg-accent-soft text-accent px-2 py-0.5 font-medium">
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
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 min-h-[44px] text-sm font-medium transition ${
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
              onClick={handleLogout}
              aria-label="Log out"
              className="inline-flex items-center justify-center rounded-xl p-2 min-h-[44px] min-w-[44px] text-ink-muted hover:text-ink hover:bg-surface-muted"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </nav>
          <button
            onClick={handleLogout}
            aria-label="Log out"
            className="sm:hidden inline-flex items-center justify-center rounded-xl p-2 min-h-[44px] min-w-[44px] text-ink-muted hover:text-ink"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="sm:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-surface/95 backdrop-blur px-2 py-1.5 flex items-center justify-around"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl px-3 py-1.5 min-h-[44px] min-w-[56px] text-[11px] font-medium transition ${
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
