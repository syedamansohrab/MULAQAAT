import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";

export async function GET() {
  try {
    if (process.env.DATABASE_URL) {
      const db = getDb();
      await db.execute(sql`SELECT 1`);
    }
    return NextResponse.json({
      status: "ok",
      demoMode: process.env.DEMO_MODE === "true",
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ status: "degraded" }, { status: 503 });
  }
}
