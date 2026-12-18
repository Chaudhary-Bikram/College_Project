"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function WishlistButton({ listingId, className = "" }: { listingId: string; className?: string }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  // Best-effort check on mount: is this room already in the user's wishlist?
  useEffect(() => {
    fetch("/api/wishlist")
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setSaved((d.items ?? []).some((i: any) => i.listingId === listingId)))
      .catch(() => {});
  }, [listingId]);

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setLoading(true);
    try {
      if (saved) {
        await fetch(`/api/wishlist/${listingId}`, { method: "DELETE" });
        setSaved(false);
      } else {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ listingId })
        });
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        setSaved(true);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      className={`inline-flex items-center justify-center rounded-full bg-white/90 backdrop-blur w-8 h-8 shadow hover:scale-105 transition-transform ${className}`}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" fill={saved ? "#ef4444" : "none"} stroke={saved ? "#ef4444" : "#6b7280"} strokeWidth="2">
        <path d="M12 21s-6.7-4.35-9.3-8.1C.9 10.2 1.4 6.6 4.3 5.1c2.2-1.1 4.6-.3 5.9 1.5.5.7.8 1 1.8 1s1.3-.3 1.8-1c1.3-1.8 3.7-2.6 5.9-1.5 2.9 1.5 3.4 5.1 1.6 7.8C18.7 16.65 12 21 12 21z" />
      </svg>
    </button>
  );
}
