import Link from "next/link";
import { prisma } from "@/lib/prisma";
import RoomCard from "@/components/RoomCard";
import SearchBox from "@/components/SearchBox";

const CATEGORIES = [
  { key: "ROOM", label: "Room", blurb: "Single & double rooms" },
  { key: "APARTMENT", label: "Apartment", blurb: "1/2/3 BHK flats" },
  { key: "HOSTEL", label: "Hostel", blurb: "Boys & girls hostels" },
  { key: "BKH", label: "BK / BKH", blurb: "Bedroom, kitchen & hall" },
  { key: "FULL_FURNISHED", label: "Full Furnished", blurb: "Studio & family units" },
  { key: "OFFICE_SPACE", label: "Office Space", blurb: "Per sqft office units" },
];

export default async function HomePage() {
  const featured = await prisma.room.findMany({
    where: { isApproved: true, isAvailable: true, isFeatured: true },
    include: { images: { take: 1, orderBy: { order: "asc" } } },
    take: 6,
    orderBy: { createdAt: "desc" },
  });

  const latest = await prisma.room.findMany({
    where: { isApproved: true, isAvailable: true },
    include: { images: { take: 1, orderBy: { order: "asc" } } },
    take: 8,
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <section className="border-b border-slate-200 bg-gradient-to-b from-white to-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center">
          <h1 className="mx-auto max-w-3xl font-display text-4xl font-semibold text-ink md:text-5xl">
            Find your perfect room in the Kathmandu Valley
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-ink/70">
            Compare verified listings across Kathmandu, Lalitpur, Bhaktapur and beyond — then book a visit
            without the middleman.
          </p>
          <div className="mt-8">
            <SearchBox />
          </div>
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="font-display text-2xl font-semibold">Popular categories</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((c) => (
            <Link
              key={c.key}
              href={`/search?category=${c.key}`}
              className="rounded-lg border border-slate-200 bg-white p-4 text-center transition hover:border-primary hover:shadow-sm"
            >
              <p className="font-medium text-ink">{c.label}</p>
              <p className="mt-1 text-xs text-ink/60">{c.blurb}</p>
            </Link>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-6">
          <h2 className="font-display text-2xl font-semibold">Featured listings</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((room) => (
              <RoomCard key={room.id} room={room as any} />
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="font-display text-2xl font-semibold">Latest rooms</h2>
        {latest.length === 0 ? (
          <p className="mt-4 text-ink/60">No listings yet — check back soon.</p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {latest.map((room) => (
              <RoomCard key={room.id} room={room as any} />
            ))}
          </div>
        )}
      </section>

      <section id="how-it-works" className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="font-display text-2xl font-semibold">Why choose GharSewa</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {[
              { title: "Verified owners", body: "Every owner submits ID and ownership documents for admin review." },
              { title: "Direct booking requests", body: "Send a visit request straight from the listing, no phone tag." },
              { title: "Agreements on demand", body: "Download a ready-to-sign rental agreement once a booking is approved." },
            ].map((item) => (
              <div key={item.title} className="rounded-lg border border-slate-200 p-5">
                <p className="font-medium text-ink">{item.title}</p>
                <p className="mt-2 text-sm text-ink/70">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
