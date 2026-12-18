import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, generateOtp, isValidNepalPhone } from "@/lib/auth-utils";
import { sendMail } from "@/lib/mailer";
import OtpEmail from "@/emails/OtpEmail";
import * as React from "react";

const registerSchema = z
  .object({
    fullName: z.string().min(2, "Full name is required"),
    email: z.string().email("Enter a valid email"),
    phone: z.string().refine(isValidNepalPhone, "Enter a valid Nepal phone number (98XXXXXXXX)"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    role: z.enum(["CUSTOMER", "OWNER"]),
    ownerType: z.enum(["HOMEOWNER", "HOSTELOWNER"]).optional(),
  })
  .refine((data) => data.role !== "OWNER" || !!data.ownerType, {
    message: "Select whether you're registering as a Homeowner or Hostel Owner",
    path: ["ownerType"],
  });

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const { fullName, email, phone, password, role, ownerType } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return NextResponse.json({ error: "Email is already registered" }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const otp = generateOtp();
    const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

    const user = await prisma.user.create({
      data: {
        fullName,
        email: normalizedEmail,
        phone,
        passwordHash,
        role,
        otp,
        otpPurpose: "REGISTER",
        otpExpiresAt,
      },
    });

    if (role === "OWNER") {
      await prisma.owner.create({ data: { userId: user.id, ownerType } });
    }

    await sendMail({
      to: normalizedEmail,
      subject: "Verify your GharSewa account",
      text: `Your verification code is ${otp}. It expires in 15 minutes.`,
      react: React.createElement(OtpEmail, {
        preview: "Verify your GharSewa account",
        heading: "Confirm your email",
        introText: "Welcome to GharSewa! Enter this code to verify your account:",
        code: otp,
      }),
    });

    return NextResponse.json(
      { message: "Registration successful. Check your email for the verification code.", userId: user.id },
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
