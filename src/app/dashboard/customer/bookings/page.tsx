import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CancelBookingButton from "@/components/CancelBookingButton";

export default async function MyBookingPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id as string;

  const bookings = await prisma.booking.findMany({
    where: { customerId: userId },
    include: { room: true },
    orderBy: { createdAt: "desc" },
  });

  const active = bookings.filter((b) => b.status === "PENDING" || b.status === "APPROVED");
  const history = bookings.filter((b) => b.status === "CANCELLED" || b.status === "REJECTED" || b.status === "COMPLETED");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">My Booking</h1>

      <div className="mt-6">
        <h2 className="font-display text-lg font-semibold">Active Requests</h2>
        {active.length === 0 ? (
          <p className="mt-3 text-sm text-ink/60">No active booking requests.</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-ink/50">
                <tr>
                  <th className="px-4 py-3">Room</th>
                  <th className="px-4 py-3">Rent</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {active.map((b) => (
                  <tr key={b.id} className="border-t border-slate-100">
                    <td className="px-4 py-3">
                      <p className="font-medium">{b.room.title}</p>
                      <p className="text-xs text-ink/50">{b.room.area}, {b.room.district.replace(/_/g, " ")}</p>
                    </td>
                    <td className="px-4 py-3">NPR {b.room.rent.toLocaleString()}/mo</td>
                    <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {b.status === "APPROVED" && (
                          <a href={`/api/agreement/${b.id}`} className="rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-white hover:bg-primary-dark">
                            Agreement
                          </a>
                        )}
                        <CancelBookingButton bookingId={b.id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-10">
        <h2 className="font-display text-lg font-semibold">History</h2>
        {history.length === 0 ? (
          <p className="mt-3 text-sm text-ink/60">No past bookings yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-ink/50">
                <tr>
                  <th className="px-4 py-3">Room</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {history.map((b) => (
                  <tr key={b.id} className="border-t border-slate-100">
                    <td className="px-4 py-3">{b.room.title}</td>
                    <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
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
