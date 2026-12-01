import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { messages, reports } from "@/db/schema";
import { withAuth } from "@/lib/authz";

const ReportSchema = z.object({
  reportedUserId: z.string().uuid(),
  conversationId: z.string().uuid().optional(),
  reason: z.string().trim().min(3).max(120),
  details: z.string().trim().max(500).optional(),
});

export const POST = withAuth(async (req, user) => {
  const parsed = ReportSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid report details" }, { status: 400 });
  }

  const db = getDb();
  let contextSnapshot: Record<string, unknown> = {};

  if (parsed.data.conversationId) {
    const recent = await db
      .select({ body: messages.body, createdAt: messages.createdAt })
      .from(messages)
      .where(eq(messages.conversationId, parsed.data.conversationId))
      .orderBy(desc(messages.createdAt))
      .limit(5);
    contextSnapshot = { recentMessages: recent };
  }

  const [report] = await db
    .insert(reports)
    .values({
      reporterId: user.id,
      reportedUserId: parsed.data.reportedUserId,
      conversationId: parsed.data.conversationId ?? null,
      reason: parsed.data.reason,
      details: parsed.data.details ?? null,
      contextSnapshot,
      status: "open",
    })
    .returning({ id: reports.id });

  return NextResponse.json({ ok: true, reportId: report.id });
});
