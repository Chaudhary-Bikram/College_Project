import { NextResponse } from "next/server";
import { getSession, SessionPayload } from "./auth";
import type { Role } from "@prisma/client";

/**
 * Ensures the request is authenticated and (optionally) has one of the
 * allowed roles. Returns either the session, or a NextResponse to return
 * immediately from the route handler.
 *
 * Usage inside a route handler:
 *   const check = requireRole(["OWNER", "ADMIN"]);
 *   if (check instanceof NextResponse) return check;
 *   const session = check;
 */
export function requireRole(allowed?: Role[]): SessionPayload | NextResponse {
  const session = getSession();

  if (!session) {
    return NextResponse.json({ error: "Not authenticated. Please log in." }, { status: 401 });
  }

  if (allowed && allowed.length > 0 && !allowed.includes(session.role)) {
    return NextResponse.json(
      { error: "You do not have permission to perform this action." },
      { status: 403 }
    );
  }

  return session;
}
