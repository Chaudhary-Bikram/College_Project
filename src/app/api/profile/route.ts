import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/require-role";

export async function GET() {
  const auth = await requireRole();
  if ("error" in auth) return auth.error;

  const user = await prisma.user.findUnique({
    where: { id: auth.userId },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      emailVerified: true,
      phoneVerified: true,
      identityVerificationStatus: true,
      ownerProfile: {
        select: {
          ownerType: true,
          verificationStatus: true,
          verificationRemarks: true,
          idType: true,
          idFrontUrl: true,
          idBackUrl: true,
          secondDocUrl: true,
        },
      },
    },
  });

  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
  return NextResponse.json({ user });
}

const patchSchema = z.object({ fullName: z.string().min(2) });

export async function PATCH(req: Request) {
  const auth = await requireRole();
  if ("error" in auth) return auth.error;

  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const user = await prisma.user.update({
    where: { id: auth.userId },
    data: { fullName: parsed.data.fullName },
  });

  return NextResponse.json({ user: { id: user.id, fullName: user.fullName } });
}
