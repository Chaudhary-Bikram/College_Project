import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import WhatsAppButton from "@/components/WhatsAppButton";
import BookingForm from "@/components/BookingForm";
import RoomGallery from "@/components/RoomGallery";

export default async function RoomDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const room = await prisma.room.findUnique({
    where: { id },
    include: {
      images: { orderBy: { order: "asc" } },
      amenities: true,
      owner: { select: { fullName: true, phone: true, ownerProfile: true } },
      reviews: { include: { user: { select: { fullName: true } } } },
    },
  });

  if (!room || !room.isApproved) notFound();

  const amenityList: [string, boolean | string | number | null][] = room.amenities
    ? [
        ["Water", room.amenities.waterIncluded ? "Included" : "Excluded"],
        ["Electricity", room.amenities.electricityIncluded ? "Included" : "Excluded"],
        ["Wi-Fi", room.amenities.wifi],
        ["Parking", room.amenities.parking],
        ["Bathroom", room.amenities.bathroom],
        ["Kitchen", room.amenities.kitchen],
        ["Balcony", room.amenities.balcony],
        ["24hr Water Tank", room.amenities.waterTank24Hr],
        ["Solar Water", room.amenities.solarWater],
        ["CCTV", room.amenities.cctv],
        ["Security Guard", room.amenities.securityGuard],
        ["Lift", room.amenities.lift],
        ["Pet Friendly", room.amenities.petFriendly],
        ["Laundry", room.amenities.laundry],
        [
          "Nearby Bus Stop",
          room.amenities.nearbyBusStopM != null ? `${room.amenities.nearbyBusStopM}m away` : null,
        ],
      ]
    : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2">
          <RoomGallery images={room.images} title={room.title} />

          <h1 className="mt-6 font-display text-2xl font-semibold">{room.title}</h1>
          <p className="mt-1 text-ink/60">
            {room.area}, {room.district.replace(/_/g, " ")}
            {room.wardNumber ? ` · Ward ${room.wardNumber}` : ""}
          </p>

          {room.description && <p className="mt-4 text-ink/80">{room.description}</p>}

          <div className="mt-6 grid grid-cols-2 gap-4 rounded-lg border border-slate-200 p-4 sm:grid-cols-4">
            <Info label="Category" value={room.category.replace(/_/g, " ")} />
            <Info label="Floor" value={room.floor ?? "—"} />
            <Info label="Size" value={room.roomSizeSqft ?? "—"} />
            <Info label="Gender" value={room.genderPreference} />
          </div>

          {amenityList.length > 0 && (
            <div className="mt-8">
              <h2 className="font-display text-lg font-semibold">Amenities</h2>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {amenityList.map(([label, value]) => (
                  <div key={label} className="rounded-md border border-slate-200 px-3 py-2 text-sm">
                    <p className="text-ink/50">{label}</p>
                    <p className="font-medium">
                      {typeof value === "boolean" ? (value ? "Yes" : "No") : value ?? "—"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {room.reviews.length > 0 && (
            <div className="mt-8">
              <h2 className="font-display text-lg font-semibold">Reviews</h2>
              <div className="mt-3 space-y-3">
                {room.reviews.map((r) => (
                  <div key={r.id} className="rounded-md border border-slate-200 p-3 text-sm">
                    <p className="font-medium">{r.user.fullName} · {r.rating}/5</p>
                    {r.comment && <p className="mt-1 text-ink/70">{r.comment}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-lg border border-slate-200 p-5">
            <p className="text-2xl font-semibold text-primary">NPR {room.rent.toLocaleString()}/mo</p>
            {room.deposit ? (
              <p className="text-sm text-ink/60">Deposit: NPR {room.deposit.toLocaleString()}</p>
            ) : null}

            <div className="mt-4 flex items-center gap-2 text-sm">
              <span className="font-medium">{room.owner.fullName}</span>
              {room.owner.ownerProfile?.verificationStatus === "VERIFIED" && (
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                  Verified
                </span>
              )}
            </div>

            <div className="mt-4 space-y-2">
              <WhatsAppButton
                phone={room.owner.phone.startsWith("977") ? room.owner.phone : `977${room.owner.phone}`}
                roomTitle={room.title}
              />
            </div>
          </div>

          <BookingForm roomId={room.id} />
        </aside>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-ink/50">{label}</p>
      <p className="text-sm font-medium">{value}</p>
    </div>
  );
}
