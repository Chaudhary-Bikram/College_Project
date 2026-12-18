import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminOwnerActions from "@/components/AdminOwnerActions";

export default async function OwnerVerificationPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "ADMIN") redirect("/login");

  const owners = await prisma.owner.findMany({
    where: { verificationStatus: { in: ["PENDING", "VERIFIED", "REJECTED"] } },
    include: { user: { select: { fullName: true, email: true, phone: true } } },
    orderBy: [{ verificationStatus: "asc" }, { createdAt: "desc" }],
  });

  const pending = owners.filter((o) => o.verificationStatus === "PENDING");
  const reviewed = owners.filter((o) => o.verificationStatus !== "PENDING");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">Owner Verification</h1>
      <p className="mt-1 text-sm text-ink/60">Review ID and registration documents submitted by owners.</p>

      <div className="mt-6">
        <h2 className="font-display text-lg font-semibold">Pending Requests</h2>
        {pending.length === 0 ? (
          <p className="mt-3 text-sm text-ink/60">No pending owner verifications.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {pending.map((o) => (
              <div key={o.id} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{o.user.fullName}</p>
                    <p className="text-sm text-ink/60">{o.user.email} · {o.user.phone}</p>
                    <p className="mt-1 text-xs text-ink/50">
                      Owner type: {o.ownerType} · ID type: {o.idType ?? "—"}
                    </p>
                  </div>
                  <AdminOwnerActions ownerId={o.id} />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 sm:max-w-md">
                  {[o.idFrontUrl, o.idBackUrl, o.secondDocUrl].filter(Boolean).map((url, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={i} src={url!} alt="Verification document" className="aspect-square w-full rounded-md border border-slate-200 object-cover" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-10">
        <h2 className="font-display text-lg font-semibold">Reviewed</h2>
        {reviewed.length === 0 ? (
          <p className="mt-3 text-sm text-ink/60">Nothing reviewed yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-ink/50">
                <tr>
                  <th className="px-4 py-3">Owner</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {reviewed.map((o) => (
                  <tr key={o.id} className="border-t border-slate-100">
                    <td className="px-4 py-3">{o.user.fullName}</td>
                    <td className="px-4 py-3">{o.ownerType}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs ${o.verificationStatus === "VERIFIED" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                        {o.verificationStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-ink/60">{o.verificationRemarks ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
