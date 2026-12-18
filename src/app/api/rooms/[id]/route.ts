import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/require-role";
import { notify, notifications } from "@/lib/notify";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: RouteParams) {
  const { id } = await params;

  const room = await prisma.room.findUnique({
    where: { id },
    include: {
      images: { orderBy: { order: "asc" } },
      amenities: true,
      owner: {
        select: {
          fullName: true,
          phone: true,
          ownerProfile: { select: { verificationStatus: true } },
        },
      },
      reviews: { include: { user: { select: { fullName: true } } }, orderBy: { createdAt: "desc" } },
    },
  });

  if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });

  // fire-and-forget view count increment
  prisma.room.update({ where: { id }, data: { viewCount: { increment: 1 } } }).catch(() => {});

  return NextResponse.json({ room });
}

export async function PUT(req: Request, { params }: RouteParams) {
  const { id } = await params;

  const auth = await requireRole(["OWNER", "ADMIN"]);
  if ("error" in auth) return auth.error;

  const room = await prisma.room.findUnique({ where: { id } });
  if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
  if (auth.role === "OWNER" && room.ownerId !== auth.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { amenities, ...roomFields } = body;

  const updated = await prisma.room.update({
    where: { id },
    data: {
      ...roomFields,
      // Owners editing a live listing should be re-reviewed by admin
      ...(auth.role === "OWNER" ? { isApproved: false } : {}),
      ...(amenities
        ? {
            amenities: {
              upsert: {
                create: amenities,
                update: amenities,
              },
            },
          }
        : {}),
    },
  });

  if (auth.role === "ADMIN" && typeof body.isApproved === "boolean") {
    const tmpl = body.isApproved
      ? notifications.listingApproved(updated.title)
      : notifications.listingRejected(updated.title, body.approvalRemarks);
    await notify(updated.ownerId, tmpl);
  }

  return NextResponse.json({ room: updated });
}

export async function DELETE(_req: Request, { params }: RouteParams) {
  const { id } = await params;

  const auth = await requireRole(["OWNER", "ADMIN"]);
  if ("error" in auth) return auth.error;

  const room = await prisma.room.findUnique({ where: { id } });
  if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
  if (auth.role === "OWNER" && room.ownerId !== auth.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.room.delete({ where: { id } });
  return NextResponse.json({ message: "Room deleted" });
}
