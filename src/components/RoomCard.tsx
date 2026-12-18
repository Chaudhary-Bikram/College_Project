import Link from "next/link";
import Image from "next/image";

type RoomCardRoom = {
  id: string;
  title: string;
  area: string;
  district: string;
  rent: number;
  category: string;
  genderPreference: string;
  images: { url: string }[];
};

const districtLabel = (d: string) =>
  d.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

export default function RoomCard({ room }: { room: RoomCardRoom }) {
  const image = room.images[0]?.url ?? "/placeholder-room.jpg";

  return (
    <Link
      href={`/rooms/${room.id}`}
      className="group overflow-hidden rounded-lg border border-slate-200 bg-white transition hover:shadow-md"
    >
      <div className="relative h-44 w-full bg-slate-100">
        <Image
          src={image}
          alt={room.title}
          fill
          sizes="(max-width: 768px) 100vw, 25vw"
          className="object-cover transition group-hover:scale-105"
        />
        <span className="absolute left-2 top-2 rounded bg-white/90 px-2 py-0.5 text-xs font-medium text-primary">
          {room.category.replace(/_/g, " ")}
        </span>
      </div>
      <div className="p-4">
        <p className="line-clamp-1 font-medium text-ink">{room.title}</p>
        <p className="mt-1 text-sm text-ink/60">
          {room.area}, {districtLabel(room.district)}
        </p>
        <div className="mt-3 flex items-center justify-between">
          <p className="font-semibold text-primary">NPR {room.rent.toLocaleString()}/mo</p>
          {room.genderPreference !== "ANYONE" && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-ink/70">
              {room.genderPreference}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
