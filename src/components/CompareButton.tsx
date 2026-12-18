"use client";

import { useCompare } from "./CompareContext";

export default function CompareButton({ listingId, className = "" }: { listingId: string; className?: string }) {
  const { isSelected, toggle } = useCompare();
  const selected = isSelected(listingId);

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(listingId);
      }}
      className={`text-xs font-medium px-2.5 py-1 rounded-full border transition-colors ${
        selected ? "bg-primary-600 text-white border-primary-600" : "bg-white text-gray-600 border-gray-300"
      } ${className}`}
    >
      {selected ? "✓ Comparing" : "+ Compare"}
    </button>
  );
}
