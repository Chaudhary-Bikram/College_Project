import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/require-role";
import { hashPassword, generateSystemPassword, isValidNepalPhone } from "@/lib/auth-utils";
import { notify, notifications } from "@/lib/notify";

// GET /api/admin/users — list all users
export async function GET(req: Request) {
  const auth = await requireRole(["ADMIN"]);
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(req.url);
  const role = searchParams.get("role");

  const users = await prisma.user.findMany({
    where: role ? { role: role as any } : {},
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      emailVerified: true,
      createdAt: true,
      ownerProfile: { select: { ownerType: true, verificationStatus: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ users });
}

const createSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().refine(isValidNepalPhone, "Enter a valid Nepal phone number (98XXXXXXXX)"),
  role: z.enum(["CUSTOMER", "OWNER", "ADMIN"]),
  ownerType: z.enum(["HOMEOWNER", "HOSTELOWNER"]).optional(),
});

// POST /api/admin/users — admin creates a user; a system password is
// generated and emailed to them, and they must reset it on first login.
export async function POST(req: Request) {
  const auth = await requireRole(["ADMIN"]);
  if ("error" in auth) return auth.error;

  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  if (parsed.data.role === "OWNER" && !parsed.data.ownerType) {
    return NextResponse.json({ error: "ownerType is required for OWNER role" }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return NextResponse.json({ error: "Email is already registered" }, { status: 409 });

  const tempPassword = generateSystemPassword();
  const passwordHash = await hashPassword(tempPassword);

  const user = await prisma.user.create({
    data: {
      fullName: parsed.data.fullName,
      email,
      phone: parsed.data.phone,
      passwordHash,
      role: parsed.data.role,
      emailVerified: true, // admin-created accounts skip self email verification
      mustResetPassword: true,
    },
  });

  if (parsed.data.role === "OWNER") {
    await prisma.owner.create({ data: { userId: user.id, ownerType: parsed.data.ownerType! } });
  }

  const tmpl = notifications.accountCreated(email, tempPassword);
  await notify(user.id, tmpl);

  return NextResponse.json(
    { user: { id: user.id, email: user.email, role: user.role }, message: "User created and credentials emailed" },
    { status: 201 }
  );
}
