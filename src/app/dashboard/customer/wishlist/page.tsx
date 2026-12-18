import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function WishlistPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id as string;

  const wishlist = await prisma.wishlist.findMany({
    where: { userId },
    include: { room: { include: { images: { take: 1 } } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">Wishlist</h1>

      {wishlist.length === 0 ? (
        <p className="mt-6 text-sm text-ink/60">
          You haven't saved any rooms yet. <a href="/search" className="text-primary underline">Browse rooms</a>
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {wishlist.map((w) => (
            <a key={w.id} href={`/rooms/${w.room.id}`} className="rounded-lg border border-slate-200 bg-white p-4 hover:border-primary hover:shadow-sm">
              <p className="font-medium">{w.room.title}</p>
              <p className="mt-1 text-xs text-ink/50">{w.room.area}, {w.room.district.replace(/_/g, " ")}</p>
              <p className="mt-2 font-semibold text-primary">NPR {w.room.rent.toLocaleString()}/mo</p>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
