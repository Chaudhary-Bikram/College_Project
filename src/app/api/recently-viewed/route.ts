import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

/** GET: the current user's last 8 viewed rooms (empty array if logged out) */
export async function GET() {
  const session = getSession();
  if (!session) return NextResponse.json({ items: [] });

  const items = await db.recentlyViewed.findMany({
    where: { userId: session.userId },
    include: {
      listing: {
        include: { images: true, owner: { select: { fullName: true, isVerifiedOwner: true } } }
      }
    },
    orderBy: { viewedAt: "desc" },
    take: 8
  });

  return NextResponse.json({ items });
}

/** POST: record (or bump) a view. Body: { listingId }. No-op if logged out. */
export async function POST(req: NextRequest) {
  const session = getSession();
  if (!session) return NextResponse.json({ ok: true, skipped: true });

  const { listingId } = await req.json();
  if (!listingId) return NextResponse.json({ error: "listingId is required." }, { status: 400 });

  await db.recentlyViewed.upsert({
    where: { userId_listingId: { userId: session.userId, listingId } },
    update: { viewedAt: new Date() },
    create: { userId: session.userId, listingId }
  });

  await db.listing.update({ where: { id: listingId }, data: { viewCount: { increment: 1 } } }).catch(() => {});

  return NextResponse.json({ ok: true });
}
