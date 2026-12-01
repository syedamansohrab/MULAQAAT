import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/lib/authz";
import { isDemoMode } from "@/lib/clock";
import { CLOCK_OFFSET_COOKIE } from "@/lib/server-clock";

const TimeTravelSchema = z.object({
  offsetHours: z.number().min(0).max(24 * 30),
});

export const POST = withAuth(async (req) => {
  if (!isDemoMode()) {
    return NextResponse.json({ error: "Demo mode is disabled" }, { status: 404 });
  }

  const parsed = TimeTravelSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid offsetHours" }, { status: 400 });
  }

  const cookieStore = await cookies();
  cookieStore.set(CLOCK_OFFSET_COOKIE, String(parsed.data.offsetHours), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });

  return NextResponse.json({ ok: true, offsetHours: parsed.data.offsetHours });
});
