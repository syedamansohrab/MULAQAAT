"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MessageCircle, ArrowRight } from "lucide-react";
import { AppHeader, Badge, Card } from "@/components/ui/primitives";

interface ConvItem {
  id: string;
  state: string;
  lastMessageAt: string | null;
  otherUser: {
    firstName: string;
    age: number;
    city: string;
    roleTitle: string;
    avatarDataUri: string;
  } | null;
}

export default function ChatsListPage() {
  const router = useRouter();
  const [convs, setConvs] = useState<ConvItem[]>([]);
  const [slotsUsed, setSlotsUsed] = useState(0);
  const [maxSlots, setMaxSlots] = useState(3);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/conversations")
      .then(async (res) => {
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        setConvs(data.conversations ?? []);
        setSlotsUsed(data.activeSlotsUsed ?? 0);
        setMaxSlots(data.maxSlots ?? 3);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [router]);

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="font-serif text-3xl text-ink">Conversations</h1>
            <p className="text-sm text-ink-muted">
              Resting or closed chats do not hold an active slot.
            </p>
          </div>
          <Badge tone={slotsUsed >= maxSlots ? "warning" : "accent"}>
            {slotsUsed} / {maxSlots} active slots
          </Badge>
        </div>

        {loading ? (
          <Card className="h-32 animate-pulse bg-surface-muted">
            <div />
          </Card>
        ) : convs.length === 0 ? (
          <Card className="text-center py-10 space-y-3">
            <MessageCircle className="w-7 h-7 text-ink-muted mx-auto" />
            <p className="text-sm text-ink-muted">
              No conversations yet. Express interest in Today&apos;s Three to start one.
            </p>
            <Link
              href="/today"
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 min-h-[44px] text-sm font-medium text-accent-fg"
            >
              View Today&apos;s Three
            </Link>
          </Card>
        ) : (
          <div className="space-y-3">
            {convs.map((c) => (
              <Link key={c.id} href={`/chats/${c.id}`} className="block">
                <Card className="flex items-center justify-between gap-3 hover:border-accent/50 transition">
                  <div className="flex items-center gap-3">
                    {c.otherUser?.avatarDataUri && (
                      <img
                        src={c.otherUser.avatarDataUri}
                        alt={c.otherUser.firstName}
                        className="h-12 w-12 rounded-2xl border border-border"
                      />
                    )}
                    <div>
                      <h2 className="font-semibold text-ink">
                        {c.otherUser?.firstName ?? "Match"}, {c.otherUser?.age ?? ""}
                      </h2>
                      <p className="text-xs text-ink-muted">
                        {c.otherUser?.roleTitle} · {c.otherUser?.city}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      tone={
                        c.state === "NUDGED"
                          ? "warning"
                          : c.state === "MEET_PLANNED" || c.state === "MET"
                            ? "success"
                            : "neutral"
                      }
                    >
                      {c.state.replaceAll("_", " ")}
                    </Badge>
                    <ArrowRight className="w-4 h-4 text-ink-muted" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
