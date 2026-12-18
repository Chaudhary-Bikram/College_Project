import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/require-role";

export async function GET() {
  const auth = await requireRole(["CUSTOMER"]);
  if ("error" in auth) return auth.error;

  const wishlist = await prisma.wishlist.findMany({
    where: { userId: auth.userId },
    include: { room: { include: { images: { take: 1, orderBy: { order: "asc" } } } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ wishlist });
}

const schema = z.object({ roomId: z.string() });

export async function POST(req: Request) {
  const auth = await requireRole(["CUSTOMER"]);
  if ("error" in auth) return auth.error;

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const item = await prisma.wishlist.upsert({
    where: { userId_roomId: { userId: auth.userId, roomId: parsed.data.roomId } },
    create: { userId: auth.userId, roomId: parsed.data.roomId },
    update: {},
  });

  return NextResponse.json({ item }, { status: 201 });
}

export async function DELETE(req: Request) {
  const auth = await requireRole(["CUSTOMER"]);
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(req.url);
  const roomId = searchParams.get("roomId");
  if (!roomId) return NextResponse.json({ error: "roomId is required" }, { status: 400 });

  await prisma.wishlist.deleteMany({ where: { userId: auth.userId, roomId } });
  return NextResponse.json({ message: "Removed from wishlist" });
}
