"use client";

import { useEffect, useState } from "react";
import RoomCard, { RoomCardListing } from "./RoomCard";

export default function RecentlyViewedSection() {
  const [items, setItems] = useState<RoomCardListing[]>([]);

  useEffect(() => {
    fetch("/api/recently-viewed")
      .then((r) => r.json())
      .then((d) => setItems((d.items ?? []).map((i: any) => i.listing)))
      .catch(() => {});
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 pb-6">
      <h2 className="text-lg font-bold text-gray-900 mb-3">Recently Viewed</h2>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {items.map((listing) => (
          <div key={listing.id} className="min-w-[260px] max-w-[260px] shrink-0">
            <RoomCard listing={listing} />
          </div>
        ))}
      </div>
    </section>
  );
}
