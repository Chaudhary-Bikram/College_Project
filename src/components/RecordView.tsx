"use client";

import { useEffect } from "react";

export default function RecordView({ listingId }: { listingId: string }) {
  useEffect(() => {
    fetch("/api/recently-viewed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId })
    }).catch(() => {});
  }, [listingId]);

  return null;
}
