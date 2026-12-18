import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/require-role";
import { notify, notifications } from "@/lib/notify";

// Owner submits/updates verification: ID type + front/back, plus a second
// registration document (ownership certificate, business registration, etc.)
const submitSchema = z.object({
  idType: z.enum(["CITIZENSHIP", "NID"]),
  idFrontUrl: z.string().url(),
  idBackUrl: z.string().url(),
  secondDocUrl: z.string().url(),
});

export async function POST(req: Request) {
  const auth = await requireRole(["OWNER"]);
  if ("error" in auth) return auth.error;

  const parsed = submitSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const owner = await prisma.owner.update({
    where: { userId: auth.userId },
    data: { ...parsed.data, verificationStatus: "PENDING", verificationRemarks: null },
  });

  return NextResponse.json({ owner, message: "Documents submitted for admin review" });
}

// Admin approves or declines owner verification, optionally with remarks
const decisionSchema = z.object({
  ownerId: z.string(),
  decision: z.enum(["VERIFIED", "REJECTED"]),
  remarks: z.string().optional(),
});

export async function PATCH(req: Request) {
  const auth = await requireRole(["ADMIN"]);
  if ("error" in auth) return auth.error;

  const parsed = decisionSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  if (parsed.data.decision === "REJECTED" && !parsed.data.remarks?.trim()) {
    return NextResponse.json({ error: "Remarks are required when declining" }, { status: 400 });
  }

  const owner = await prisma.owner.update({
    where: { id: parsed.data.ownerId },
    data: {
      verificationStatus: parsed.data.decision,
      verificationRemarks: parsed.data.decision === "REJECTED" ? parsed.data.remarks : null,
      verifiedAt: parsed.data.decision === "VERIFIED" ? new Date() : null,
    },
  });

  const tmpl =
    parsed.data.decision === "VERIFIED"
      ? notifications.ownerVerified()
      : notifications.ownerVerificationRejected(parsed.data.remarks);
  await notify(owner.userId, tmpl);

  return NextResponse.json({ owner });
}
