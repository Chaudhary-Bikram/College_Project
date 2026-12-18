"use client";

import { useState } from "react";
import Image from "next/image";

export default function RoomGallery({ images, title }: { images: { id: string; url: string }[]; title: string }) {
  const [active, setActive] = useState(0);
  const photos = images.length ? images : [{ id: "placeholder", url: "/placeholder-room.jpg" }];

  return (
    <div>
      <div className="relative h-80 w-full overflow-hidden rounded-xl bg-slate-100 sm:h-96">
        <Image src={photos[active].url} alt={title} fill className="object-cover" priority />
      </div>

      {photos.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {photos.map((img, i) => (
            <button
              key={img.id}
              onClick={() => setActive(i)}
              className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-md border-2 transition ${
                active === i ? "border-primary" : "border-transparent opacity-80 hover:opacity-100"
              }`}
            >
              <Image src={img.url} alt={`${title} photo ${i + 1}`} fill className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
