import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { email, otp } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });

  if (
    !user ||
    user.otp !== otp ||
    user.otpPurpose !== "REGISTER" ||
    !user.otpExpiresAt ||
    user.otpExpiresAt < new Date()
  ) {
    return NextResponse.json({ error: "Invalid or expired code" }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerified: true, otp: null, otpPurpose: null, otpExpiresAt: null },
  });

  return NextResponse.json({ message: "Email verified. You can now log in." });
}
