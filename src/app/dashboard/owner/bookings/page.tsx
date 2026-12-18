import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import BookingActionButtons from "@/components/BookingActionButtons";

export default async function OwnerBookingRequestPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id as string;

  const bookings = await prisma.booking.findMany({
    where: { room: { ownerId: userId } },
    include: { room: { select: { title: true } }, customer: { select: { fullName: true, phone: true } } },
    orderBy: { createdAt: "desc" },
  });

  const pending = bookings.filter((b) => b.status === "PENDING");
  const others = bookings.filter((b) => b.status !== "PENDING");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">Booking Request</h1>

      <div className="mt-6">
        <h2 className="font-display text-lg font-semibold">Pending Requests</h2>
        {pending.length === 0 ? (
          <p className="mt-3 text-sm text-ink/60">No pending booking requests.</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-ink/50">
                <tr>
                  <th className="px-4 py-3">Room</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pending.map((b) => (
                  <tr key={b.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-medium">{b.room.title}</td>
                    <td className="px-4 py-3">{b.customer.fullName}<br /><span className="text-xs text-ink/50">{b.customer.phone}</span></td>
                    <td className="px-4 py-3 text-ink/70">{b.message ?? "—"}</td>
                    <td className="px-4 py-3"><BookingActionButtons bookingId={b.id} status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-10">
        <h2 className="font-display text-lg font-semibold">Accepted / Cancelled Requests</h2>
        {others.length === 0 ? (
          <p className="mt-3 text-sm text-ink/60">No history yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-ink/50">
                <tr>
                  <th className="px-4 py-3">Room</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Agreement</th>
                </tr>
              </thead>
              <tbody>
                {others.map((b) => (
                  <tr key={b.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-medium">{b.room.title}</td>
                    <td className="px-4 py-3">{b.customer.fullName}</td>
                    <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                    <td className="px-4 py-3">
                      {b.status === "APPROVED" && (
                        <a href={`/api/agreement/${b.id}`} className="rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-white hover:bg-primary-dark">
                          Download
                        </a>
                      )}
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
