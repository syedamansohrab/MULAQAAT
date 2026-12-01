import { NextResponse } from "next/server";
import { destroyCurrentSession } from "@/lib/auth";
import { withAuth } from "@/lib/authz";

export const POST = withAuth(async () => {
  await destroyCurrentSession();
  return NextResponse.json({ ok: true });
});
