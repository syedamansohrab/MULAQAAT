import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { and, eq, gt } from "drizzle-orm";
import { cookies } from "next/headers";
import { getDb } from "@/db";
import { sessions, users } from "@/db/schema";

export const SESSION_COOKIE_NAME = "mulaqaat_session";
const SESSION_TTL_MS = 14 * 24 * 60 * 60 * 1000;

export function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateOtpCode(): string {
  return String(crypto.randomInt(100000, 999999));
}

export async function createSession(userId: string): Promise<string> {
  const db = getDb();
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await db.insert(sessions).values({
    userId,
    tokenHash,
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  return rawToken;
}

export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (raw) {
    const db = getDb();
    await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(raw)));
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function destroyAllUserSessions(userId: string): Promise<void> {
  const db = getDb();
  await db.delete(sessions).where(eq(sessions.userId, userId));
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export interface AuthUser {
  id: string;
  emailLower: string;
  role: "member" | "moderator";
  isDemo: boolean;
}

export async function getSessionUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;

  const db = getDb();
  const now = new Date();
  const rows = await db
    .select({
      id: users.id,
      emailLower: users.emailLower,
      role: users.role,
      isDemo: users.isDemo,
      isActive: users.isActive,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.tokenHash, hashToken(raw)), gt(sessions.expiresAt, now)))
    .limit(1);

  if (rows.length === 0 || !rows[0].isActive) return null;

  return {
    id: rows[0].id,
    emailLower: rows[0].emailLower,
    role: rows[0].role === "moderator" ? "moderator" : "member",
    isDemo: rows[0].isDemo,
  };
}
