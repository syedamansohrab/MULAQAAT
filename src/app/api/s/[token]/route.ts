import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { conversations, meetPlans, profiles } from "@/db/schema";
import { generateAvatarDataUri } from "@/domain/avatars";
import { getServerNow } from "@/lib/server-clock";

export async function GET(
  _req: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const db = getDb();
  const now = await getServerNow();

  const [plan] = await db
    .select()
    .from(meetPlans)
    .where(eq(meetPlans.shareToken, token))
    .limit(1);

  if (!plan || plan.shareExpiresAt <= now) {
    return NextResponse.json(
      { error: "This safety share link has expired or does not exist." },
      { status: 404 }
    );
  }

  const [conv] = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, plan.conversationId))
    .limit(1);

  if (!conv) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const partnerId = plan.proposerId === conv.userLo ? conv.userHi : conv.userLo;
  const [proposer] = await db
    .select({ firstName: profiles.firstName })
    .from(profiles)
    .where(eq(profiles.userId, plan.proposerId))
    .limit(1);
  const [partner] = await db
    .select({ firstName: profiles.firstName, avatarSeed: profiles.avatarSeed })
    .from(profiles)
    .where(eq(profiles.userId, partnerId))
    .limit(1);

  // FR-E2: No chat content shown, minimal data only
  return NextResponse.json({
    proposerFirstName: proposer?.firstName ?? "Member",
    partnerFirstName: partner?.firstName ?? "Match",
    partnerAvatarDataUri: partner ? generateAvatarDataUri(partner.avatarSeed) : null,
    venueName: plan.venueName,
    venueArea: plan.venueArea,
    meetTime: plan.acceptedSlot ?? plan.slot1,
    expiresAt: plan.shareExpiresAt,
  });
}
