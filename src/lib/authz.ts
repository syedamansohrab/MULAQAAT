import { NextResponse } from "next/server";
import { getSessionUser, type AuthUser } from "./auth";

export const PUBLIC_ROUTES = [
  "/api/health",
  "/api/auth/signup",
  "/api/auth/verify-otp",
  "/api/auth/login",
  "/api/auth/demo-login",
  "/api/demo/reset",
  "/api/s/[token]",
  "/api/billing/webhook",
  "/api/cron/sweep",
] as const;

type Handler<C = unknown> = (
  req: Request,
  user: AuthUser,
  context: C
) => Promise<Response>;

export function withAuth<C = unknown>(handler: Handler<C>) {
  return async (req: Request, context: C): Promise<Response> => {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return handler(req, user, context);
  };
}

export function withRole<C = unknown>(
  role: "moderator",
  handler: Handler<C>
) {
  return withAuth<C>(async (req, user, context) => {
    if (user.role !== role) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return handler(req, user, context);
  });
}

export function assertParticipant(userId: string, userLo: string, userHi: string): void {
  if (userId !== userLo && userId !== userHi) {
    throw new ForbiddenError("Not a participant in this conversation");
  }
}

export function assertOwner(userId: string, ownerId: string): void {
  if (userId !== ownerId) {
    throw new ForbiddenError("Resource does not belong to user");
  }
}

export class ForbiddenError extends Error {
  constructor(message = "Forbidden") {
    super(message);
    this.name = "ForbiddenError";
  }
}
