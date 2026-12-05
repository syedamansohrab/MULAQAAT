import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

function getMetadataBase(): URL {
  const raw = process.env.APP_URL?.trim();
  if (raw) {
    try {
      return new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    } catch {
      // Fallback below
    }
  }
  return new URL("https://mulaqaat-dun.vercel.app");
}

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: "Mulaqaat — Fewer matches. Real coffee dates.",
  description:
    "Three thoughtful introductions a day. Real coffee dates, no endless swiping. Built for young Indian professionals.",
  openGraph: {
    title: "Mulaqaat — Fewer matches. Real coffee dates.",
    description:
      "Trust-first dating for young Indian professionals: 3 daily introductions, anti-ghosting care, workplace privacy shields, and safer first coffee dates.",
    type: "website",
    siteName: "Mulaqaat",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mulaqaat — Fewer matches. Real coffee dates.",
    description:
      "Three thoughtful introductions a day. Real coffee dates, no endless swiping.",
  },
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
          className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(230,83,114,0.12),transparent_70%)]"
        />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-border bg-surface/80 py-6 px-4 text-sm text-ink-muted">
          <div className="mx-auto max-w-4xl flex flex-wrap items-center justify-between gap-3">
            <span>Mulaqaat · Fewer matches. Real coffee dates.</span>
            <nav aria-label="Legal and safety" className="flex flex-wrap gap-4">
              <Link href="/demo" className="hover:text-accent transition">
                30-Second Demo
              </Link>
              <Link href="/legal/safety" className="hover:text-accent transition">
                Safety Center
              </Link>
              <Link href="/legal/privacy" className="hover:text-accent transition">
                Privacy
              </Link>
              <Link href="/legal/terms" className="hover:text-accent transition">
                Terms
              </Link>
              <Link href="/grievance" className="hover:text-accent transition">
                Grievance Officer
              </Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
