import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { email } = await req.json();
  if (!email) {
    return NextResponse.json({ error: "Email is required." }, { status: 400 });
  }

  const user = await db.user.findUnique({ where: { email } });

  // Always respond the same way whether or not the account exists,
  // so we don't leak which emails are registered.
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 1000 * 60 * 30); // 30 minutes

    await db.passwordReset.create({ data: { userId: user.id, token, expiresAt } });

    // TODO: wire up an email provider (e.g. Resend, SendGrid) to actually
    // deliver `${process.env.NEXT_PUBLIC_SITE_URL}/reset-password?token=${token}`
    console.log(`[GharSewa] Password reset link for ${email}: /reset-password?token=${token}`);
  }

  return NextResponse.json({
    message: "If an account with that email exists, a reset link has been sent."
  });
}
