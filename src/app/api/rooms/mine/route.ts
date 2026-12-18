import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/rbac";

export async function GET() {
  const check = requireRole(["OWNER"]);
  if (check instanceof NextResponse) return check;
  const session = check;

  const listings = await db.listing.findMany({
    where: { ownerId: session.userId },
    include: { images: true },
    orderBy: { createdAt: "desc" }
  });

  return NextResponse.json({ listings });
}
