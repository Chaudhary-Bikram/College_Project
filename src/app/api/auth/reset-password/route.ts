import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { token, newPassword } = await req.json();

  if (!token || !newPassword || newPassword.length < 6) {
    return NextResponse.json(
      { error: "A valid token and a password of at least 6 characters are required." },
      { status: 400 }
    );
  }

  const record = await db.passwordReset.findUnique({ where: { token } });
  if (!record || record.expiresAt < new Date()) {
    return NextResponse.json({ error: "This reset link is invalid or has expired." }, { status: 400 });
  }

  const passwordHash = await hashPassword(newPassword);

  await db.$transaction([
    db.user.update({ where: { id: record.userId }, data: { passwordHash } }),
    db.passwordReset.delete({ where: { token } })
  ]);

  return NextResponse.json({ message: "Password updated. You can now log in." });
}
