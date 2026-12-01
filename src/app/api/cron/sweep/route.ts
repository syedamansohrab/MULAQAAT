import { notInArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { conversations } from "@/db/schema";
import { TERMINAL_STATES } from "@/domain/lifecycle";
import { syncConversationLifecycle } from "@/lib/conversation-sync";

export async function POST(req: Request) {
  const auth = req.headers.get("authorization");
  const secret = process.env.CRON_SECRET;
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const now = new Date();
  const openConvs = await db
    .select()
    .from(conversations)
    .where(notInArray(conversations.state, Array.from(TERMINAL_STATES)));

  await Promise.all(openConvs.map((c) => syncConversationLifecycle(c, now)));

  return NextResponse.json({ ok: true, swept: openConvs.length });
}
