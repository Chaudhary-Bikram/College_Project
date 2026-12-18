import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const check = requireRole(["ADMIN"]);
  if (check instanceof NextResponse) return check;

  const status = req.nextUrl.searchParams.get("status") ?? "PENDING";

  const listings = await db.listing.findMany({
    where: { status: status as any },
    include: { images: true, owner: { select: { fullName: true, phone: true, isVerifiedOwner: true } } },
    orderBy: { createdAt: "asc" }
  });

  return NextResponse.json({ listings });
}
