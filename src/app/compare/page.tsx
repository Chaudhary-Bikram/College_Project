"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ROOM_CATEGORY_LABELS } from "@/types";
import { useCompare } from "@/components/CompareContext";

interface CompareListing {
  id: string;
  title: string;
  category: string;
  rentAmount: number;
  municipality: string;
  tole: string;
  waterElectricity: string;
  parkingAvailable: boolean;
  bathroomType: string;
  hostelType?: string | null;
  sharingType?: string | null;
  otherAmenities: string[];
  images: { url: string }[];
  owner: { fullName: string; isVerifiedOwner: boolean };
}

function ComparePageInner() {
  const searchParams = useSearchParams();
  const { remove } = useCompare();
  const ids = (searchParams.get("ids") ?? "").split(",").filter(Boolean);
  const [listings, setListings] = useState<CompareListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (ids.length === 0) {
      setLoading(false);
      return;
    }
    fetch(`/api/rooms/compare?ids=${ids.join(",")}`)
      .then((r) => r.json())
      .then((d) => setListings(d.listings ?? []))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  if (loading) return <div className="max-w-6xl mx-auto px-4 py-10 text-gray-500">Loading comparison...</div>;

  if (listings.length < 2) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold mb-2">Compare Rooms</h1>
        <div className="card p-8 text-center text-gray-500">
          Select at least 2 rooms from the search page to compare them side by side.{" "}
          <Link href="/" className="text-primary-700 font-medium">Browse listings</Link>
        </div>
      </div>
    );
  }

  const rows: { label: string; render: (l: CompareListing) => React.ReactNode }[] = [
    { label: "Category", render: (l) => ROOM_CATEGORY_LABELS[l.category] ?? l.category },
    { label: "Rent", render: (l) => `NPR ${l.rentAmount.toLocaleString("en-IN")}/mo` },
    { label: "Location", render: (l) => `${l.tole}, ${l.municipality}` },
    { label: "Water/Electricity", render: (l) => (l.waterElectricity === "INCLUDED" ? "Included" : "Extra") },
    { label: "Bathroom", render: (l) => (l.bathroomType === "ATTACHED" ? "Attached" : "Common") },
    { label: "Parking", render: (l) => (l.parkingAvailable ? "Yes" : "No") },
    { label: "Hostel Type", render: (l) => l.hostelType ?? "—" },
    { label: "Sharing", render: (l) => l.sharingType?.replace("_", " ") ?? "—" },
    { label: "Amenities", render: (l) => (l.otherAmenities.length ? l.otherAmenities.join(", ") : "—") },
    { label: "Verified Owner", render: (l) => (l.owner.isVerifiedOwner ? "Yes ✓" : "No") }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">Compare Rooms</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="p-4 text-left text-gray-400 w-40">&nbsp;</th>
              {listings.map((l) => (
                <th key={l.id} className="p-4 text-left min-w-[220px]">
                  <div className="relative w-full h-32 rounded-lg overflow-hidden bg-gray-100 mb-2">
                    <Image src={l.images[0]?.url ?? "/placeholder-room.jpg"} alt={l.title} fill className="object-cover" />
                  </div>
                  <Link href={`/rooms/${l.id}`} className="font-semibold hover:text-primary-700">{l.title}</Link>
                  <button
                    onClick={() => remove(l.id)}
                    className="block text-xs text-red-500 hover:underline mt-1"
                  >
                    Remove
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-gray-100">
                <td className="p-4 font-medium text-gray-500">{row.label}</td>
                {listings.map((l) => (
                  <td key={l.id} className="p-4 text-gray-700">{row.render(l)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="max-w-6xl mx-auto px-4 py-10 text-gray-500">Loading...</div>}>
      <ComparePageInner />
    </Suspense>
  );
}
