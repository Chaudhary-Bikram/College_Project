import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminIdentityActions from "@/components/AdminIdentityActions";

export default async function UserVerificationPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "ADMIN") redirect("/login");

  const users = await prisma.user.findMany({
    where: { identityVerificationStatus: { in: ["PENDING", "VERIFIED", "REJECTED"] } },
    select: {
      id: true, fullName: true, email: true, role: true,
      identityVerificationStatus: true, idType: true, idFrontUrl: true, idBackUrl: true,
    },
    orderBy: [{ identityVerificationStatus: "asc" }, { createdAt: "desc" }],
  });

  const pending = users.filter((u) => u.identityVerificationStatus === "PENDING");
  const reviewed = users.filter((u) => u.identityVerificationStatus !== "PENDING");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">User Verification</h1>
      <p className="mt-1 text-sm text-ink/60">Review identity documents submitted by customers.</p>

      <div className="mt-6">
        <h2 className="font-display text-lg font-semibold">Pending Requests</h2>
        {pending.length === 0 ? (
          <p className="mt-3 text-sm text-ink/60">No pending identity verifications.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {pending.map((u) => (
              <div key={u.id} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{u.fullName}</p>
                    <p className="text-sm text-ink/60">{u.email} · {u.role}</p>
                    <p className="mt-1 text-xs text-ink/50">ID type: {u.idType ?? "—"}</p>
                  </div>
                  <AdminIdentityActions userId={u.id} />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 sm:max-w-xs">
                  {[u.idFrontUrl, u.idBackUrl].filter(Boolean).map((url, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={i} src={url!} alt="ID document" className="aspect-square w-full rounded-md border border-slate-200 object-cover" />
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
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {reviewed.map((u) => (
                  <tr key={u.id} className="border-t border-slate-100">
                    <td className="px-4 py-3">{u.fullName}</td>
                    <td className="px-4 py-3">{u.role}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs ${u.identityVerificationStatus === "VERIFIED" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                        {u.identityVerificationStatus}
                      </span>
                    </td>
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
