import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyPassword, signSession, SESSION_COOKIE, SESSION_COOKIE_OPTIONS } from "@/lib/auth";
import { loginSchema } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { email, password } = parsed.data;
    const user = await db.user.findUnique({ where: { email } });

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    if (!user.isActive) {
      return NextResponse.json(
        { error: "Your account has been suspended. Contact GharSewa support." },
        { status: 403 }
      );
    }

    const token = signSession({
      userId: user.id,
      role: user.role,
      fullName: user.fullName,
      email: user.email
    });

    const res = NextResponse.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        role: user.role,
        email: user.email,
        isVerifiedOwner: user.isVerifiedOwner
      }
    });
    res.cookies.set(SESSION_COOKIE, token, SESSION_COOKIE_OPTIONS);
    return res;
  } catch (err) {
    console.error("[/api/auth/login]", err);
    const message = err instanceof Error ? err.message : "Something went wrong while logging you in.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
