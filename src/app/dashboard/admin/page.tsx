import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AdminOverviewPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "ADMIN") redirect("/login");

  const [
    totalCustomers,
    totalHomeowners,
    totalHostelOwners,
    totalLiveRooms,
    liveRooms,
    pendingOwnerVerifications,
    pendingUserVerifications,
    pendingRoomApprovals,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.owner.count({ where: { ownerType: "HOMEOWNER" } }),
    prisma.owner.count({ where: { ownerType: "HOSTELOWNER" } }),
    prisma.room.count({ where: { isApproved: true, isAvailable: true } }),
    prisma.room.findMany({
      where: { isApproved: true, isAvailable: true },
      include: { images: { take: 1 }, owner: { select: { fullName: true } } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.owner.count({ where: { verificationStatus: "PENDING" } }),
    prisma.user.count({ where: { identityVerificationStatus: "PENDING" } }),
    prisma.room.count({ where: { isApproved: false } }),
  ]);

  const totalPending = pendingOwnerVerifications + pendingUserVerifications + pendingRoomApprovals;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">Admin Overview</h1>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <Stat label="Customers" value={totalCustomers} />
        <Stat label="Homeowners" value={totalHomeowners} />
        <Stat label="Hostel Owners" value={totalHostelOwners} />
        <Stat label="Total Live Rooms" value={totalLiveRooms} />
        <Stat label="Pending Verifications" value={totalPending} accent />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-4">
        <Link href="/dashboard/admin/owner-verification" className="rounded-lg border border-slate-200 bg-white p-4 hover:border-primary">
          <p className="text-lg font-semibold text-primary">{pendingOwnerVerifications}</p>
          <p className="text-xs text-ink/60">Owner verifications to review</p>
        </Link>
        <Link href="/dashboard/admin/user-verification" className="rounded-lg border border-slate-200 bg-white p-4 hover:border-primary">
          <p className="text-lg font-semibold text-primary">{pendingUserVerifications}</p>
          <p className="text-xs text-ink/60">User verifications to review</p>
        </Link>
        <Link href="/dashboard/admin/room-approval" className="rounded-lg border border-slate-200 bg-white p-4 hover:border-primary">
          <p className="text-lg font-semibold text-primary">{pendingRoomApprovals}</p>
          <p className="text-xs text-ink/60">Listings to approve</p>
        </Link>
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Live Rooms</h2>
          <Link href="/search" className="text-sm font-medium text-primary underline">View public site</Link>
        </div>
        {liveRooms.length === 0 ? (
          <p className="mt-3 text-sm text-ink/60">No live rooms yet.</p>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {liveRooms.map((r) => (
              <div key={r.id} className="rounded-lg border border-slate-200 bg-white p-4">
                <p className="font-medium">{r.title}</p>
                <p className="text-xs text-ink/50">{r.area}, {r.district.replace(/_/g, " ")}</p>
                <p className="mt-1 text-sm text-primary">NPR {r.rent.toLocaleString()}/mo</p>
                <p className="mt-1 text-xs text-ink/40">Owner: {r.owner.fullName}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className={`text-2xl font-semibold ${accent ? "text-amber-600" : "text-primary"}`}>{value}</p>
      <p className="text-xs text-ink/60">{label}</p>
    </div>
  );
}
