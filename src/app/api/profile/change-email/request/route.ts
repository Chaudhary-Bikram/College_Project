import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/require-role";
import { generateOtp } from "@/lib/auth-utils";
import { sendMail } from "@/lib/mailer";
import OtpEmail from "@/emails/OtpEmail";
import * as React from "react";

const schema = z.object({ newEmail: z.string().email() });

export async function POST(req: Request) {
  const auth = await requireRole();
  if ("error" in auth) return auth.error;

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });

  const newEmail = parsed.data.newEmail.toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email: newEmail } });
  if (existing) return NextResponse.json({ error: "That email is already in use" }, { status: 409 });

  const otp = generateOtp();
  const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await prisma.user.update({
    where: { id: auth.userId },
    data: { pendingEmail: newEmail, otp, otpPurpose: "EMAIL_CHANGE", otpExpiresAt },
  });

  await sendMail({
    to: newEmail,
    subject: "Confirm your new GharSewa email",
    text: `Your verification code is ${otp}. It expires in 15 minutes.`,
    react: React.createElement(OtpEmail, {
      preview: "Confirm your new email address",
      heading: "Confirm your new email",
      introText: "Enter this code in GharSewa to confirm this is your new email address:",
      code: otp,
    }),
  });

  return NextResponse.json({ message: "Verification code sent to your new email address" });
}
