"use client";

import { useEffect, useState, use } from "react";
import { ShieldCheck, MapPin, Clock, PhoneCall } from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";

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
      <div className="flex items-center gap-2 text-success">
        <ShieldCheck className="w-5 h-5" />
        <span className="font-semibold text-sm">Mulaqaat Trusted-Contact Safety Card</span>
      </div>

      {error ? (
        <Card className="space-y-2">
          <h1 className="font-semibold text-ink">Link unavailable</h1>
          <p className="text-sm text-ink-muted">{error}</p>
        </Card>
      ) : !data ? (
        <Card>
          <p className="text-sm text-ink-muted">Loading safety card...</p>
        </Card>
      ) : (
        <Card className="space-y-4">
          <div className="flex items-center gap-3">
            {data.partnerAvatarDataUri && (
              <img
                src={data.partnerAvatarDataUri}
                alt={`${data.partnerFirstName} avatar`}
                className="h-14 w-14 rounded-2xl border border-border"
              />
            )}
            <div>
              <Badge tone="success">Public venue meet</Badge>
              <h1 className="font-semibold text-lg text-ink mt-1">
                {data.proposerFirstName} is meeting {data.partnerFirstName}
              </h1>
            </div>
          </div>

          <div className="space-y-2 text-sm text-ink-muted border-t border-border pt-3">
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-accent" />
              <span>
                <strong>{data.venueName}</strong> · {data.venueArea}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-accent" />
              <span>{new Date(data.meetTime).toLocaleString()}</span>
            </p>
          </div>

          <p className="text-xs text-ink-muted">
            No chat content is ever shared here. This link automatically expires 2 hours after the scheduled meet.
          </p>

          <a
            href="tel:112"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-danger px-4 py-2.5 min-h-[44px] text-sm font-medium text-white"
          >
            <PhoneCall className="w-4 h-4" /> Call Emergency (112)
          </a>
        </Card>
      )}
    </main>
  );
}
