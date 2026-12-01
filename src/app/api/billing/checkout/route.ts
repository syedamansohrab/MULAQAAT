import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { entitlements, payments } from "@/db/schema";
import { withAuth } from "@/lib/authz";
import { isDemoMode } from "@/lib/clock";

export const POST = withAuth(async (_req, user) => {
  const db = getDb();
  const orderId = `order_${crypto.randomBytes(10).toString("hex")}`;

  await db.insert(payments).values({
    userId: user.id,
    providerOrderId: orderId,
    amountInr: 149,
    status: isDemoMode() ? "captured_demo" : "created",
  });

  if (isDemoMode()) {
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await db.insert(entitlements).values({
      userId: user.id,
      tier: "plus_30d",
      maxSlots: 6,
      expiresAt,
    });

    return NextResponse.json({
      ok: true,
      mode: "demo_test_pass",
      orderId,
      expiresAt: expiresAt.toISOString(),
    });
  }

  return NextResponse.json({
    ok: true,
    mode: "razorpay_test",
    orderId,
    amountInr: 149,
  });
});
