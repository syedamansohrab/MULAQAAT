import { NextResponse } from "next/server";
import { destroyAllUserSessions } from "@/lib/auth";
import { withAuth } from "@/lib/authz";

export const POST = withAuth(async (_req, user) => {
  await destroyAllUserSessions(user.id);
  return NextResponse.json({ ok: true });
});
