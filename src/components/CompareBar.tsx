"use client";

import Link from "next/link";
import { useCompare } from "./CompareContext";

export default function CompareBar() {
  const { ids, remove, clear } = useCompare();

  if (ids.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium">{ids.length} room{ids.length > 1 ? "s" : ""} selected to compare</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={clear} className="text-sm text-gray-300 hover:text-white">Clear all</button>
          <Link
            href={`/compare?ids=${ids.join(",")}`}
            className={`btn-primary text-sm ${ids.length < 2 ? "opacity-50 pointer-events-none" : ""}`}
          >
            Compare Now
          </Link>
        </div>
      </div>
    </div>
  );
}
