import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/rbac";

/** GET: list owners pending verification (those with a document but not yet verified) */
export async function GET() {
  const check = requireRole(["ADMIN"]);
  if (check instanceof NextResponse) return check;

  const pendingOwners = await db.user.findMany({
    where: { role: "OWNER", isVerifiedOwner: false, ownerDocumentUrl: { not: null } },
    select: { id: true, fullName: true, email: true, phone: true, ownerDocumentUrl: true, createdAt: true }
  });

  return NextResponse.json({ owners: pendingOwners });
}

/** POST: approve or reject a specific owner's verification */
export async function POST(req: NextRequest) {
  const check = requireRole(["ADMIN"]);
  if (check instanceof NextResponse) return check;

  const { userId, approve } = await req.json();
  if (!userId || typeof approve !== "boolean") {
    return NextResponse.json({ error: "userId and approve (boolean) are required." }, { status: 400 });
  }

  const user = await db.user.update({
    where: { id: userId },
    data: { isVerifiedOwner: approve }
  });

  return NextResponse.json({ user: { id: user.id, isVerifiedOwner: user.isVerifiedOwner } });
}
