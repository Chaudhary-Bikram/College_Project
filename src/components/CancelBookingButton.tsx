"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CancelBookingButton({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const cancel = async () => {
    if (!confirm("Cancel this booking request?")) return;
    setLoading(true);
    await fetch(`/api/bookings/${bookingId}/cancel`, { method: "PATCH" });
    setLoading(false);
    router.refresh();
  };

  return (
    <button
      onClick={cancel}
      disabled={loading}
      className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-medium text-ink hover:bg-slate-200 disabled:opacity-60"
    >
      Cancel
    </button>
  );
}
