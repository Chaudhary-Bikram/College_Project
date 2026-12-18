import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function OwnerOverviewPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id as string;

  const [owner, totalRooms, pendingBookings, recentRooms] = await Promise.all([
    prisma.owner.findUnique({ where: { userId } }),
    prisma.room.count({ where: { ownerId: userId } }),
    prisma.booking.count({ where: { room: { ownerId: userId }, status: "PENDING" } }),
    prisma.room.findMany({
      where: { ownerId: userId },
      include: { images: { take: 1 } },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
  ]);

  const ownerTypeLabel = owner?.ownerType === "HOSTELOWNER" ? "Hostel Owner" : "Homeowner";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold">{ownerTypeLabel} Overview</h1>
        </div>
        <Link href="/dashboard/owner/add-room" className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark">
          + Add Listing
        </Link>
      </div>

      {owner?.verificationStatus !== "VERIFIED" && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
          <span className="font-medium text-amber-700">Verification: {owner?.verificationStatus ?? "UNVERIFIED"}</span>
          <Link href="/dashboard/owner/verify" className="text-primary underline">Complete verification</Link>
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Stat label="Total Rooms" value={totalRooms} />
        <Stat label="Pending Booking Requests" value={pendingBookings} accent={pendingBookings > 0} />
        <Stat label="Verification" value={owner?.verificationStatus === "VERIFIED" ? "✓" : "—"} />
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">My Rooms</h2>
          <Link href="/dashboard/owner/listings" className="text-sm font-medium text-primary underline">View all</Link>
        </div>
        {recentRooms.length === 0 ? (
          <p className="mt-3 text-sm text-ink/60">You haven't listed any rooms yet.</p>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {recentRooms.map((r) => (
              <div key={r.id} className="rounded-lg border border-slate-200 bg-white p-4">
                <p className="font-medium">{r.title}</p>
                <p className="mt-1 text-sm text-primary">NPR {r.rent.toLocaleString()}/mo</p>
                <span className={`mt-2 inline-block rounded-full px-2 py-0.5 text-xs ${r.isApproved ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                  {r.isApproved ? "Approved" : "Pending review"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: number | string; accent?: boolean }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className={`text-2xl font-semibold ${accent ? "text-amber-600" : "text-primary"}`}>{value}</p>
      <p className="text-xs text-ink/60">{label}</p>
    </div>
  );
}
