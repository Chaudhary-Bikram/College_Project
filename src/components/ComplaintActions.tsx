"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ComplaintActions({ complaintId }: { complaintId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const setStatus = async (status: "UNDER_REVIEW" | "RESOLVED" | "DISMISSED") => {
    setLoading(true);
    await fetch(`/api/complaints/${complaintId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setLoading(false);
    router.refresh();
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={() => setStatus("UNDER_REVIEW")}
        disabled={loading}
        className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium hover:bg-slate-200 disabled:opacity-60"
      >
        Mark reviewing
      </button>
      <button
        onClick={() => setStatus("RESOLVED")}
        disabled={loading}
        className="rounded-md bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-200 disabled:opacity-60"
      >
        Resolve
      </button>
      <button
        onClick={() => setStatus("DISMISSED")}
        disabled={loading}
        className="rounded-md bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-200 disabled:opacity-60"
      >
        Dismiss
      </button>
    </div>
  );
}
