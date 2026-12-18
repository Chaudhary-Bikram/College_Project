import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/require-role";
import { notify, notifications } from "@/lib/notify";

// GET /api/bookings — customer sees their bookings, owner sees requests on their rooms
export async function GET() {
  const auth = await requireRole(["CUSTOMER", "OWNER", "ADMIN"]);
  if ("error" in auth) return auth.error;

  const bookings = await prisma.booking.findMany({
    where:
      auth.role === "CUSTOMER"
        ? { customerId: auth.userId }
        : auth.role === "OWNER"
        ? { room: { ownerId: auth.userId } }
        : {},
    include: {
      room: { select: { title: true, area: true, district: true, rent: true, ownerId: true } },
      customer: { select: { fullName: true, phone: true } },
      agreement: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ bookings });
}

const createBookingSchema = z.object({
  roomId: z.string(),
  preferredVisitDate: z.string().datetime().optional(),
  message: z.string().optional(),
});

// POST /api/bookings — customer requests a booking
export async function POST(req: Request) {
  const auth = await requireRole(["CUSTOMER"]);
  if ("error" in auth) return auth.error;

  const parsed = createBookingSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const room = await prisma.room.findUnique({ where: { id: parsed.data.roomId } });
  if (!room || !room.isAvailable || !room.isApproved) {
    return NextResponse.json({ error: "Room is not available for booking" }, { status: 400 });
  }

  const booking = await prisma.booking.create({
    data: {
      roomId: parsed.data.roomId,
      customerId: auth.userId,
      preferredVisitDate: parsed.data.preferredVisitDate
        ? new Date(parsed.data.preferredVisitDate)
        : undefined,
      message: parsed.data.message,
    },
  });

  const tmpl = notifications.bookingRequested(room.title);
  await notify(room.ownerId, tmpl);

  return NextResponse.json({ booking }, { status: 201 });
}
