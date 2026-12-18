import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import OwnerListingsTable from "@/components/OwnerListingsTable";

export default async function MyListingPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id as string;

  const rooms = await prisma.room.findMany({
    where: { ownerId: userId },
    include: { _count: { select: { bookings: true } } },
    orderBy: { createdAt: "desc" },
  });

  const rows = rooms.map((r) => ({
    id: r.id,
    title: r.title,
    rent: r.rent,
    isApproved: r.isApproved,
    isAvailable: r.isAvailable,
    viewCount: r.viewCount,
    bookingCount: r._count.bookings,
    hasLocation: Boolean(r.latitude && r.longitude),
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">My Listing</h1>
        <Link href="/dashboard/owner/add-room" className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark">
          + Add Listing
        </Link>
      </div>

      <div className="mt-6">
        <OwnerListingsTable rooms={rows} />
      </div>
    </div>
  );
}
