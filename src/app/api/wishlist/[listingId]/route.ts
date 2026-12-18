import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/rbac";

export async function DELETE(_req: Request, { params }: { params: { listingId: string } }) {
  const check = requireRole(["CUSTOMER"]);
  if (check instanceof NextResponse) return check;
  const session = check;

  await db.wishlist.deleteMany({ where: { userId: session.userId, listingId: params.listingId } });
  return NextResponse.json({ ok: true });
}
