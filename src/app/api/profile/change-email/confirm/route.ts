import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/require-role";

const schema = z.object({ otp: z.string().length(6) });

export async function POST(req: Request) {
  const auth = await requireRole();
  if ("error" in auth) return auth.error;

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid code" }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { id: auth.userId } });
  if (
    !user?.pendingEmail ||
    user.otp !== parsed.data.otp ||
    user.otpPurpose !== "EMAIL_CHANGE" ||
    !user.otpExpiresAt ||
    user.otpExpiresAt < new Date()
  ) {
    return NextResponse.json({ error: "Invalid or expired code" }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: auth.userId },
    data: {
      email: user.pendingEmail,
      emailVerified: true,
      pendingEmail: null,
      otp: null,
      otpPurpose: null,
      otpExpiresAt: null,
    },
  });

  return NextResponse.json({ message: "Email updated successfully. Please log in again." });
}
