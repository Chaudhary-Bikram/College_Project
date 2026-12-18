"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function BookingActionButtons({ bookingId, status }: { bookingId: string; status: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const act = async (action: "approve" | "reject") => {
    setLoading(true);
    await fetch(`/api/bookings/${bookingId}/${action}`, { method: "PATCH" });
    setLoading(false);
    router.refresh();
  };

  if (status !== "PENDING") {
    return <span className="text-xs text-ink/50">{status}</span>;
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={() => act("approve")}
        disabled={loading}
        className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
      >
        Approve
      </button>
      <button
        onClick={() => act("reject")}
        disabled={loading}
        className="rounded-md bg-red-100 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-200 disabled:opacity-60"
      >
        Reject
      </button>
    </div>
  );
}
