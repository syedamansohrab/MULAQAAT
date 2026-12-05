import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mulaqaat — Fewer matches. Real meetings.",
  description:
    "A trust-first dating web app for young Indian professionals. Three explained introductions a day, anti-ghosting care, and safer first meetings.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-canvas text-ink relative overflow-x-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(224,122,95,0.14),transparent_68%)]"
        />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-border bg-surface/60 py-6 px-4 text-xs text-ink-muted">
          <div className="mx-auto max-w-4xl flex flex-wrap items-center justify-between gap-3">
            <span>Mulaqaat (Prototype) · Fewer matches. Real meetings.</span>
            <nav aria-label="Legal and safety" className="flex flex-wrap gap-4">
              <Link href="/demo" className="hover:underline">
                Demo Guide
              </Link>
              <Link href="/legal/safety" className="hover:underline">
                Safety Center
              </Link>
              <Link href="/legal/privacy" className="hover:underline">
                Privacy
              </Link>
              <Link href="/legal/terms" className="hover:underline">
                Terms
              </Link>
              <Link href="/grievance" className="hover:underline">
                Grievance Officer
              </Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
