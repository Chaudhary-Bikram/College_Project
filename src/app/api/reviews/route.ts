import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { z } from "zod";

const reviewSchema = z.object({
  listingId: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5).max(1000)
});

/** GET /api/reviews?listingId=... — public list + aggregate rating */
export async function GET(req: NextRequest) {
  const listingId = req.nextUrl.searchParams.get("listingId");
  if (!listingId) return NextResponse.json({ error: "listingId query param is required." }, { status: 400 });

  const [reviews, aggregate] = await Promise.all([
    db.review.findMany({
      where: { listingId },
      include: { user: { select: { fullName: true } } },
      orderBy: { createdAt: "desc" }
    }),
    db.review.aggregate({ where: { listingId }, _avg: { rating: true }, _count: true })
  ]);

  return NextResponse.json({
    reviews,
    averageRating: aggregate._avg.rating ?? 0,
    reviewCount: aggregate._count
  });
}

/** POST /api/reviews — customer-only, requires a completed/approved booking on that listing */
export async function POST(req: NextRequest) {
  const check = requireRole(["CUSTOMER"]);
  if (check instanceof NextResponse) return check;
  const session = check;

  const body = await req.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const { listingId, rating, comment } = parsed.data;

  const eligibleBooking = await db.booking.findFirst({
    where: {
      listingId,
      customerId: session.userId,
      status: { in: ["APPROVED", "COMPLETED"] }
    }
  });

  if (!eligibleBooking) {
    return NextResponse.json(
      { error: "You can only review a room after your booking has been approved." },
      { status: 403 }
    );
  }

  try {
    const review = await db.review.create({
      data: { listingId, userId: session.userId, rating, comment }
    });
    return NextResponse.json({ review }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "You've already reviewed this room." }, { status: 409 });
  }
}
