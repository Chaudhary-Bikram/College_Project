import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/rbac";

const ALLOWED_TRANSITIONS = {
  OWNER: ["APPROVED", "REJECTED"],
  CUSTOMER: ["CANCELLED"],
  ADMIN: ["APPROVED", "REJECTED", "CANCELLED", "COMPLETED"]
} as const;

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const check = requireRole();
  if (check instanceof NextResponse) return check;
  const session = check;

  const booking = await db.booking.findUnique({
    where: { id: params.id },
    include: { listing: true }
  });
  if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });

  if (session.role === "OWNER" && booking.listing.ownerId !== session.userId) {
    return NextResponse.json({ error: "This booking does not belong to your listing." }, { status: 403 });
  }
  if (session.role === "CUSTOMER" && booking.customerId !== session.userId) {
    return NextResponse.json({ error: "This is not your booking." }, { status: 403 });
  }

  const { status, ownerResponse } = await req.json();
  const allowed = ALLOWED_TRANSITIONS[session.role];

  if (!allowed.includes(status)) {
    return NextResponse.json(
      { error: `A ${session.role.toLowerCase()} cannot set booking status to ${status}.` },
      { status: 400 }
    );
  }

  const updated = await db.booking.update({
    where: { id: params.id },
    data: { status, ownerResponse }
  });

  // Once approved, mark the room unavailable so it stops showing in search.
  if (status === "APPROVED") {
    await db.listing.update({ where: { id: booking.listingId }, data: { isAvailable: false } });
  }

  return NextResponse.json({ booking: updated });
}
