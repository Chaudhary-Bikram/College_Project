import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/require-role";
import { notify } from "@/lib/notify";

const schema = z.object({
  status: z.enum(["UNDER_REVIEW", "RESOLVED", "DISMISSED"]),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const auth = await requireRole(["ADMIN"]);
  if ("error" in auth) return auth.error;

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const complaint = await prisma.complaint.update({
    where: { id },
    data: {
      status: parsed.data.status,
      resolvedAt: parsed.data.status === "RESOLVED" ? new Date() : null,
    },
  });

  if (parsed.data.status === "RESOLVED") {
    await notify(complaint.userId, {
      title: "Complaint resolved",
      message: "Your complaint has been reviewed and resolved by our team.",
    });
  }

  return NextResponse.json({ complaint });
}
