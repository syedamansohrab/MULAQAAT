import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { createSession } from "@/lib/auth";
import { isDemoMode } from "@/lib/clock";

const DemoLoginSchema = z.object({
  account: z.enum(["eval.a@demo.invalid", "eval.b@demo.invalid", "mod@demo.invalid"]),
});

export async function POST(req: Request) {
  if (!isDemoMode()) {
    return NextResponse.json({ error: "Demo mode is disabled" }, { status: 404 });
  }

  const parsed = DemoLoginSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid demo account" }, { status: 400 });
  }

  const db = getDb();
  const found = await db
    .select()
    .from(users)
    .where(eq(users.emailLower, parsed.data.account))
    .limit(1);

  if (found.length === 0 || !found[0].isDemo) {
    return NextResponse.json(
      { error: "Demo account not seeded yet. Run npm run db:seed." },
      { status: 404 }
    );
  }

  await createSession(found[0].id);
  return NextResponse.json({
    ok: true,
    role: found[0].role,
    redirectTo: found[0].role === "moderator" ? "/admin" : "/today",
  });
}
