import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { auditLogs, reports, users } from "@/db/schema";
import { withRole } from "@/lib/authz";

export const GET = withRole("moderator", async () => {
  const db = getDb();
  const queue = await db
    .select()
    .from(reports)
    .orderBy(desc(reports.createdAt))
    .limit(50);

  const logs = await db
    .select()
    .from(auditLogs)
    .orderBy(desc(auditLogs.createdAt))
    .limit(30);

  return NextResponse.json({ reports: queue, auditLogs: logs });
});

const ResolveSchema = z.object({
  reportId: z.string().uuid(),
  decision: z.enum(["resolved", "dismissed", "ban_user"]),
  note: z.string().trim().min(2).max(300),
});

export const POST = withRole("moderator", async (req, user) => {
  const parsed = ResolveSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid resolution payload" }, { status: 400 });
  }

  const db = getDb();
  const [report] = await db
    .select()
    .from(reports)
    .where(eq(reports.id, parsed.data.reportId))
    .limit(1);

  if (!report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  const nextStatus = parsed.data.decision === "dismissed" ? "dismissed" : "resolved";

  await db
    .update(reports)
    .set({
      status: nextStatus,
      resolvedBy: user.id,
      resolutionNote: parsed.data.note,
      resolvedAt: new Date(),
    })
    .where(eq(reports.id, report.id));

  if (parsed.data.decision === "ban_user") {
    await db
      .update(users)
      .set({ isActive: false })
      .where(eq(users.id, report.reportedUserId));
  }

  await db.insert(auditLogs).values({
    actorId: user.id,
    action: `report_${parsed.data.decision}`,
    targetId: report.id,
    details: { note: parsed.data.note, reportedUserId: report.reportedUserId },
  });

  return NextResponse.json({ ok: true });
});
