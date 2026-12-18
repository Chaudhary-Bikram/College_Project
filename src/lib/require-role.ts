import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";

type Role = "CUSTOMER" | "OWNER" | "ADMIN";

/**
 * Ensures the current request is authenticated and, optionally, that the
 * session user holds one of the allowed roles. Returns the session on
 * success, or a NextResponse (401/403) to return immediately on failure.
 */
export async function requireRole(allowed?: Role[]) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const role = (session.user as any).role as Role;
  if (allowed && !allowed.includes(role)) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return { session, userId: (session.user as any).id as string, role };
}
