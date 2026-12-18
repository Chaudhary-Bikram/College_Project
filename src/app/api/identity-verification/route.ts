import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/require-role";
import { notify, notifications } from "@/lib/notify";

const submitSchema = z.object({
  idType: z.enum(["CITIZENSHIP", "NID"]),
  idFrontUrl: z.string().url(),
  idBackUrl: z.string().url(),
});

// POST — any logged-in user (typically a customer) submits ID documents
export async function POST(req: Request) {
  const auth = await requireRole();
  if ("error" in auth) return auth.error;

  const parsed = submitSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const user = await prisma.user.update({
    where: { id: auth.userId },
    data: { ...parsed.data, identityVerificationStatus: "PENDING" },
  });

  return NextResponse.json({
    identityVerificationStatus: user.identityVerificationStatus,
    message: "Documents submitted for admin review",
  });
}

const decisionSchema = z.object({
  userId: z.string(),
  decision: z.enum(["VERIFIED", "REJECTED"]),
});

// PATCH — admin approves or rejects a user's identity verification
export async function PATCH(req: Request) {
  const auth = await requireRole(["ADMIN"]);
  if ("error" in auth) return auth.error;

  const parsed = decisionSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const user = await prisma.user.update({
    where: { id: parsed.data.userId },
    data: {
      identityVerificationStatus: parsed.data.decision,
      identityVerifiedAt: parsed.data.decision === "VERIFIED" ? new Date() : null,
    },
  });

  const tmpl =
    parsed.data.decision === "VERIFIED"
      ? notifications.identityVerified()
      : notifications.identityVerificationRejected();
  await notify(user.id, tmpl);

  return NextResponse.json({ user: { id: user.id, identityVerificationStatus: user.identityVerificationStatus } });
}
