"use client";

import { useEffect, useState, use } from "react";
import { ShieldCheck, MapPin, Clock, PhoneCall, Coffee } from "lucide-react";
import { Avatar, Badge, Card } from "@/components/ui/primitives";

interface ShareData {
  proposerFirstName: string;
  partnerFirstName: string;
  partnerAvatarDataUri: string | null;
  venueName: string;
  venueArea: string;
  meetTime: string;
  expiresAt: string;
}

export default function TrustedContactSharePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const [data, setData] = useState<ShareData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/s/${token}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Expired");
        setData(json);
      })
      .catch((err) => setError(err.message));
  }, [token]);

  return (
    <main className="mx-auto max-w-md px-4 py-12 space-y-6">
      <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-4 py-1.5 text-success">
        <ShieldCheck className="w-4 h-4" />
        <span className="font-semibold text-sm">Mulaqaat Trusted-Contact Safety Card</span>
      </div>

      {error ? (
        <Card className="space-y-2">
          <h1 className="font-serif text-2xl text-ink">Link unavailable</h1>
          <p className="text-base text-ink-muted">{error}</p>
        </Card>
      ) : !data ? (
        <Card>
          <p className="text-base text-ink-muted">Loading safety card...</p>
        </Card>
      ) : (
        <Card className="space-y-5">
          <div className="flex items-center gap-4">
            {data.partnerAvatarDataUri && (
              <Avatar
                src={data.partnerAvatarDataUri}
                alt={`${data.partnerFirstName} avatar`}
                size={68}
                rounded="full"
              />
            )}
            <div className="space-y-1">
              <Badge tone="success">
                <Coffee className="w-3.5 h-3.5" /> Public café meet
              </Badge>
              <h1 className="font-serif text-2xl text-ink">
                {data.proposerFirstName} is meeting {data.partnerFirstName}
              </h1>
            </div>
          </div>

          <div className="rounded-2xl bg-surface-muted p-4 space-y-2.5 text-base text-ink">
            <p className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-accent shrink-0" />
              <span>
                <strong>{data.venueName}</strong> · {data.venueArea}
              </span>
            </p>
            <p className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-accent shrink-0" />
              <span>{new Date(data.meetTime).toLocaleString()}</span>
            </p>
          </div>

          <p className="text-sm text-ink-muted leading-relaxed">
            Shared for peace of mind. No private chat messages are ever shown here, and this link automatically expires 2 hours after the scheduled meet.
          </p>

          <a
            href="tel:112"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-danger px-5 py-3 min-h-[48px] text-base font-medium text-white shadow-sm"
          >
            <PhoneCall className="w-4 h-4" /> Call Emergency (112)
          </a>
        </Card>
      )}
    </main>
  );
}
