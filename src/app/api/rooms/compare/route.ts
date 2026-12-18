import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/** GET /api/rooms/compare?ids=id1,id2,id3 — public, up to 4 listings */
export async function GET(req: NextRequest) {
  const idsParam = req.nextUrl.searchParams.get("ids");
  if (!idsParam) return NextResponse.json({ listings: [] });

  const ids = idsParam.split(",").filter(Boolean).slice(0, 4);

  const listings = await db.listing.findMany({
    where: { id: { in: ids } },
    include: { images: true, owner: { select: { fullName: true, isVerifiedOwner: true } } }
  });

  // Preserve the order the user selected them in.
  const ordered = ids.map((id) => listings.find((l) => l.id === id)).filter(Boolean);

  return NextResponse.json({ listings: ordered });
}
