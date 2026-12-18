import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function CustomerOverviewPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id as string;

  const [user, bookings, wishlistCount] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { identityVerificationStatus: true } }),
    prisma.booking.findMany({
      where: { customerId: userId },
      include: { room: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.wishlist.count({ where: { userId } }),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">My Overview</h1>

      {user?.identityVerificationStatus !== "VERIFIED" && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
          <span className="font-medium text-amber-700">Identity: {user?.identityVerificationStatus ?? "UNVERIFIED"}</span>
          <Link href="/dashboard/verify-identity" className="text-primary underline">Get verified</Link>
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Stat label="Total Bookings" value={bookings.length} />
        <Stat label="Wishlist Items" value={wishlistCount} />
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Recent Bookings</h2>
          <Link href="/dashboard/customer/bookings" className="text-sm font-medium text-primary underline">View all</Link>
        </div>
        {bookings.length === 0 ? (
          <p className="mt-3 text-sm text-ink/60">No booking requests yet. <Link href="/search" className="text-primary underline">Browse rooms</Link></p>
        ) : (
          <div className="mt-3 space-y-2">
            {bookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4">
                <div>
                  <p className="font-medium">{b.room.title}</p>
                  <p className="text-xs text-ink/50">{b.room.area}, {b.room.district.replace(/_/g, " ")}</p>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-2xl font-semibold text-primary">{value}</p>
      <p className="text-xs text-ink/60">{label}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-700",
    APPROVED: "bg-emerald-100 text-emerald-700",
    REJECTED: "bg-red-100 text-red-700",
    CANCELLED: "bg-slate-100 text-slate-600",
    COMPLETED: "bg-blue-100 text-blue-700",
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${colors[status] ?? ""}`}>{status}</span>;
}
