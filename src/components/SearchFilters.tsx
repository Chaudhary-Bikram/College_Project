"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { KATHMANDU_VALLEY_MUNICIPALITIES, ROOM_CATEGORY_LABELS } from "@/types";

export default function SearchFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [municipality, setMunicipality] = useState(searchParams.get("municipality") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [minRent, setMinRent] = useState(searchParams.get("minRent") ?? "");
  const [maxRent, setMaxRent] = useState(searchParams.get("maxRent") ?? "");
  const [parking, setParking] = useState(searchParams.get("parking") === "true");
  const [verifiedOnly, setVerifiedOnly] = useState(searchParams.get("verifiedOnly") === "true");

  function applyFilters(e?: React.FormEvent) {
    e?.preventDefault();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (municipality) params.set("municipality", municipality);
    if (category) params.set("category", category);
    if (minRent) params.set("minRent", minRent);
    if (maxRent) params.set("maxRent", maxRent);
    if (parking) params.set("parking", "true");
    if (verifiedOnly) params.set("verifiedOnly", "true");
    router.push(`/?${params.toString()}`);
  }

  return (
    <form onSubmit={applyFilters} className="card p-4 md:p-6 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <input
          className="input md:col-span-2"
          placeholder="Search by area, tole, or landmark (e.g. Kalanki, Baneshwor)"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select className="input" value={municipality} onChange={(e) => setMunicipality(e.target.value)}>
          <option value="">All Municipalities</option>
          {KATHMANDU_VALLEY_MUNICIPALITIES.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All Room Types</option>
          {Object.entries(ROOM_CATEGORY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 items-center">
        <input
          className="input"
          type="number"
          placeholder="Min Rent (NPR)"
          value={minRent}
          onChange={(e) => setMinRent(e.target.value)}
        />
        <input
          className="input"
          type="number"
          placeholder="Max Rent (NPR)"
          value={maxRent}
          onChange={(e) => setMaxRent(e.target.value)}
        />
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" checked={parking} onChange={(e) => setParking(e.target.checked)} />
          Parking available
        </label>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} />
          Verified owner only
        </label>
        <button type="submit" className="btn-primary">Search</button>
      </div>
    </form>
  );
}
