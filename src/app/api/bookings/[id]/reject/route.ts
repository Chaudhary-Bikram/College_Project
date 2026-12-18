import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/require-role";
import { notify, notifications } from "@/lib/notify";

export async function PATCH(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const auth = await requireRole(["OWNER"]);
  if ("error" in auth) return auth.error;

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { room: true },
  });
  if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  if (booking.room.ownerId !== auth.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updated = await prisma.booking.update({
    where: { id },
    data: { status: "REJECTED" },
  });

  const tmpl = notifications.bookingRejected(booking.room.title);
  await notify(booking.customerId, tmpl);

  return NextResponse.json({ booking: updated });
}
