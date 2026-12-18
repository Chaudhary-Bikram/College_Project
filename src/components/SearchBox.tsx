"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const DISTRICTS = [
  "KATHMANDU", "LALITPUR", "BHAKTAPUR", "KIRTIPUR", "BUDHANILKANTHA",
  "TOKHA", "MADHYAPUR_THIMI", "GODAWARI", "CHANDRAGIRI", "NAGARJUN", "OTHERS",
];
const CATEGORIES = ["ROOM", "BK", "BKH", "APARTMENT", "FULL_FURNISHED", "HOSTEL", "OFFICE_SPACE"];

export default function SearchBox() {
  const router = useRouter();
  const [district, setDistrict] = useState("");
  const [category, setCategory] = useState("");
  const [maxRent, setMaxRent] = useState("");

  const onSearch = () => {
    const params = new URLSearchParams();
    if (district) params.set("district", district);
    if (category) params.set("category", category);
    if (maxRent) params.set("maxRent", maxRent);
    router.push(`/search?${params.toString()}`);
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row">
      <select
        value={district}
        onChange={(e) => setDistrict(e.target.value)}
        className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-sm"
      >
        <option value="">Any location</option>
        {DISTRICTS.map((d) => (
          <option key={d} value={d}>
            {d.replace(/_/g, " ")}
          </option>
        ))}
      </select>

      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-sm"
      >
        <option value="">Any category</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c.replace(/_/g, " ")}
          </option>
        ))}
      </select>

      <input
        type="number"
        placeholder="Max rent (NPR)"
        value={maxRent}
        onChange={(e) => setMaxRent(e.target.value)}
        className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-sm"
      />

      <button
        onClick={onSearch}
        className="rounded-md bg-primary px-6 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
      >
        Search
      </button>
    </div>
  );
}
