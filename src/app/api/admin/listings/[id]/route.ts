import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/rbac";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const check = requireRole(["ADMIN"]);
  if (check instanceof NextResponse) return check;

  const { status, rejectionReason } = await req.json();
  const allowed = ["APPROVED", "REJECTED", "SUSPENDED"];
  if (!allowed.includes(status)) {
    return NextResponse.json({ error: `status must be one of ${allowed.join(", ")}` }, { status: 400 });
  }

  const listing = await db.listing.update({
    where: { id: params.id },
    data: { status, rejectionReason: status === "REJECTED" ? rejectionReason ?? null : null }
  });

  return NextResponse.json({ listing });
}
