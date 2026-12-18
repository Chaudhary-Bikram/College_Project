import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/require-role";
import { generateOtp, isValidNepalPhone } from "@/lib/auth-utils";
import { sendMail } from "@/lib/mailer";
import OtpEmail from "@/emails/OtpEmail";
import * as React from "react";

const schema = z.object({
  newPhone: z.string().refine(isValidNepalPhone, "Enter a valid Nepal phone number (98XXXXXXXX)"),
});

export async function POST(req: Request) {
  const auth = await requireRole();
  if ("error" in auth) return auth.error;

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { id: auth.userId } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const otp = generateOtp();
  const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await prisma.user.update({
    where: { id: auth.userId },
    data: { pendingPhone: parsed.data.newPhone, otp, otpPurpose: "PHONE_CHANGE", otpExpiresAt },
  });

  // NOTE: no SMS gateway is wired up yet, so the confirmation code is sent
  // to the account's verified email instead. Swap this for an SMS provider
  // (e.g. Sparrow SMS / Twilio) when one is available.
  await sendMail({
    to: user.email,
    subject: "Confirm your new GharSewa phone number",
    text: `Your verification code to confirm phone number ${parsed.data.newPhone} is ${otp}. It expires in 15 minutes.`,
    react: React.createElement(OtpEmail, {
      preview: "Confirm your new phone number",
      heading: "Confirm your new phone number",
      introText: `Enter this code in GharSewa to confirm ${parsed.data.newPhone} as your new phone number:`,
      code: otp,
    }),
  });

  return NextResponse.json({ message: "Verification code sent to your registered email" });
}
