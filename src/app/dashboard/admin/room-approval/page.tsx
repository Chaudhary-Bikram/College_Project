import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminRoomActions from "@/components/AdminRoomActions";

export default async function RoomApprovalPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "ADMIN") redirect("/login");

  const pendingRooms = await prisma.room.findMany({
    where: { isApproved: false },
    include: { owner: { select: { fullName: true } }, images: { take: 3 } },
    orderBy: { createdAt: "desc" },
  });

  const recentlyDeclined = await prisma.room.findMany({
    where: { isApproved: false, approvalRemarks: { not: null } },
    include: { owner: { select: { fullName: true } } },
    orderBy: { updatedAt: "desc" },
    take: 10,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">Room Approval</h1>
      <p className="mt-1 text-sm text-ink/60">Review new and edited listings before they go live.</p>

      <div className="mt-6">
        <h2 className="font-display text-lg font-semibold">Pending Listings</h2>
        {pendingRooms.length === 0 ? (
          <p className="mt-3 text-sm text-ink/60">No listings awaiting approval.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {pendingRooms.map((r) => (
              <div key={r.id} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{r.title}</p>
                    <p className="text-sm text-ink/60">
                      By {r.owner.fullName} · NPR {r.rent.toLocaleString()}/mo · {r.area}, {r.district.replace(/_/g, " ")}
                    </p>
                    <p className="mt-1 text-xs text-ink/50">{r.category.replace(/_/g, " ")}</p>
                  </div>
                  <AdminRoomActions roomId={r.id} />
                </div>
                {r.images.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:max-w-md">
                    {r.images.map((img) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={img.id} src={img.url} alt={r.title} className="aspect-square w-full rounded-md border border-slate-200 object-cover" />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {recentlyDeclined.length > 0 && (
        <div className="mt-10">
          <h2 className="font-display text-lg font-semibold">Recently Declined</h2>
          <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-ink/50">
                <tr>
                  <th className="px-4 py-3">Listing</th>
                  <th className="px-4 py-3">Owner</th>
                  <th className="px-4 py-3">Reason</th>
                </tr>
              </thead>
              <tbody>
                {recentlyDeclined.map((r) => (
                  <tr key={r.id} className="border-t border-slate-100">
                    <td className="px-4 py-3">{r.title}</td>
                    <td className="px-4 py-3">{r.owner.fullName}</td>
                    <td className="px-4 py-3 text-ink/60">{r.approvalRemarks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
