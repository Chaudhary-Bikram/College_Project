import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/require-role";

export async function GET() {
  const auth = await requireRole(["CUSTOMER", "ADMIN"]);
  if ("error" in auth) return auth.error;

  const complaints = await prisma.complaint.findMany({
    where: auth.role === "CUSTOMER" ? { userId: auth.userId } : {},
    include: { room: { select: { title: true } }, user: { select: { fullName: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ complaints });
}

const schema = z.object({
  roomId: z.string().optional(),
  reason: z.enum(["FAKE_LISTING", "FRAUD_OWNER", "WRONG_INFO", "SAFETY_ISSUE", "PAYMENT_DISPUTE", "OTHER"]),
  details: z.string().min(10, "Please provide more detail"),
});

export async function POST(req: Request) {
  const auth = await requireRole(["CUSTOMER"]);
  if ("error" in auth) return auth.error;

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const complaint = await prisma.complaint.create({
    data: { ...parsed.data, userId: auth.userId },
  });

  return NextResponse.json({ complaint }, { status: 201 });
}
