import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/require-role";
import { hashPassword, generateSystemPassword } from "@/lib/auth-utils";
import { notify, notifications } from "@/lib/notify";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const auth = await requireRole(["ADMIN"]);
  if ("error" in auth) return auth.error;

  const tempPassword = generateSystemPassword();
  const passwordHash = await hashPassword(tempPassword);

  const user = await prisma.user.update({
    where: { id },
    data: { passwordHash, mustResetPassword: true },
  });

  const tmpl = notifications.passwordReset(tempPassword);
  await notify(user.id, tmpl);

  return NextResponse.json({ message: "Password reset and emailed to the user" });
}
