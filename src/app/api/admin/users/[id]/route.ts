import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/require-role";
import { isValidNepalPhone } from "@/lib/auth-utils";

type RouteParams = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  fullName: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().refine(isValidNepalPhone, "Enter a valid Nepal phone number").optional(),
});

export async function PATCH(req: Request, { params }: RouteParams) {
  const { id } = await params;

  const auth = await requireRole(["ADMIN"]);
  if ("error" in auth) return auth.error;

  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  if (parsed.data.email) {
    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing && existing.id !== id) {
      return NextResponse.json({ error: "That email is already in use" }, { status: 409 });
    }
  }

  const user = await prisma.user.update({
    where: { id },
    data: {
      ...parsed.data,
      ...(parsed.data.email ? { email: parsed.data.email.toLowerCase(), emailVerified: true } : {}),
      ...(parsed.data.phone ? { phoneVerified: true } : {}),
    },
  });

  return NextResponse.json({
    user: { id: user.id, fullName: user.fullName, email: user.email, phone: user.phone },
  });
}

export async function DELETE(_req: Request, { params }: RouteParams) {
  const { id } = await params;

  const auth = await requireRole(["ADMIN"]);
  if ("error" in auth) return auth.error;

  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ message: "User deleted" });
}
