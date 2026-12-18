import { prisma } from "@/lib/prisma";
import RoomCard from "@/components/RoomCard";
import type { Prisma } from "@prisma/client";

const DISTRICTS = [
  "KATHMANDU", "LALITPUR", "BHAKTAPUR", "KIRTIPUR", "BUDHANILKANTHA",
  "TOKHA", "MADHYAPUR_THIMI", "GODAWARI", "CHANDRAGIRI", "NAGARJUN", "OTHERS",
];
const CATEGORIES = ["ROOM", "BK", "BKH", "APARTMENT", "FULL_FURNISHED", "HOSTEL", "OFFICE_SPACE"];

type SearchParams = { [key: string]: string | undefined };

export default async function SearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const resolvedSearchParams = await searchParams;
  const { district, category, genderPreference, minRent, maxRent, area, verifiedOwner } = resolvedSearchParams;

  const where: Prisma.RoomWhereInput = {
    isApproved: true,
    isAvailable: true,
    ...(district ? { district: district as any } : {}),
    ...(category ? { category: category as any } : {}),
    ...(genderPreference ? { genderPreference: genderPreference as any } : {}),
    ...(area ? { area: { contains: area, mode: "insensitive" } } : {}),
    ...(minRent || maxRent
      ? { rent: { ...(minRent ? { gte: Number(minRent) } : {}), ...(maxRent ? { lte: Number(maxRent) } : {}) } }
      : {}),
    ...(verifiedOwner === "true" ? { owner: { ownerProfile: { verificationStatus: "VERIFIED" } } } : {}),
  };

  const rooms = await prisma.room.findMany({
    where,
    include: { images: { take: 1, orderBy: { order: "asc" } } },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    take: 30,
  });

  const buildHref = (overrides: Record<string, string | undefined>) => {
    const params = new URLSearchParams(resolvedSearchParams as Record<string, string>);
    Object.entries(overrides).forEach(([k, v]) => (v ? params.set(k, v) : params.delete(k)));
    return `/search?${params.toString()}`;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">Search rooms</h1>

      <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-4">
        <aside className="space-y-6 md:col-span-1">
          <div>
            <p className="mb-2 text-sm font-medium">District</p>
            <div className="flex flex-wrap gap-2">
              <a
                href={buildHref({ district: undefined })}
                className={`rounded-full border px-3 py-1 text-xs ${!district ? "border-primary bg-primary/10 text-primary" : "border-slate-200"}`}
              >
                Any
              </a>
              {DISTRICTS.map((d) => (
                <a
                  key={d}
                  href={buildHref({ district: d })}
                  className={`rounded-full border px-3 py-1 text-xs ${district === d ? "border-primary bg-primary/10 text-primary" : "border-slate-200"}`}
                >
                  {d.replace(/_/g, " ")}
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium">Category</p>
            <div className="flex flex-wrap gap-2">
              <a
                href={buildHref({ category: undefined })}
                className={`rounded-full border px-3 py-1 text-xs ${!category ? "border-primary bg-primary/10 text-primary" : "border-slate-200"}`}
              >
                Any
              </a>
              {CATEGORIES.map((c) => (
                <a
                  key={c}
                  href={buildHref({ category: c })}
                  className={`rounded-full border px-3 py-1 text-xs ${category === c ? "border-primary bg-primary/10 text-primary" : "border-slate-200"}`}
                >
                  {c.replace(/_/g, " ")}
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium">Gender preference</p>
            <div className="flex flex-wrap gap-2">
              {["FAMILY", "BOYS", "GIRLS", "ANYONE"].map((g) => (
                <a
                  key={g}
                  href={buildHref({ genderPreference: g })}
                  className={`rounded-full border px-3 py-1 text-xs ${genderPreference === g ? "border-primary bg-primary/10 text-primary" : "border-slate-200"}`}
                >
                  {g}
                </a>
              ))}
            </div>
          </div>

          <a
            href={buildHref({ verifiedOwner: verifiedOwner === "true" ? undefined : "true" })}
            className={`block rounded-md border px-3 py-2 text-center text-xs ${verifiedOwner === "true" ? "border-primary bg-primary/10 text-primary" : "border-slate-200"}`}
          >
            Verified owners only
          </a>
        </aside>

        <div className="md:col-span-3">
          <p className="mb-4 text-sm text-ink/60">{rooms.length} rooms found</p>
          {rooms.length === 0 ? (
            <p className="text-ink/60">No rooms match your filters. Try widening your search.</p>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rooms.map((room) => (
                <RoomCard key={room.id} room={room as any} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
