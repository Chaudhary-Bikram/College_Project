"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function OwnerRoomActions({ roomId, isAvailable }: { roomId: string; isAvailable: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const toggleAvailability = async () => {
    setLoading(true);
    await fetch(`/api/rooms/${roomId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: !isAvailable }),
    });
    setLoading(false);
    router.refresh();
  };

  const deleteRoom = async () => {
    if (!confirm("Delete this listing permanently?")) return;
    setLoading(true);
    await fetch(`/api/rooms/${roomId}`, { method: "DELETE" });
    setLoading(false);
    router.refresh();
  };

  return (
    <div className="flex gap-2">
      <Link
        href={`/dashboard/owner/rooms/${roomId}/edit`}
        className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium hover:bg-slate-200"
      >
        Edit
      </Link>
      <button
        onClick={toggleAvailability}
        disabled={loading}
        className="rounded-md bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700 hover:bg-amber-200 disabled:opacity-60"
      >
        {isAvailable ? "Mark Occupied" : "Mark Available"}
      </button>
      <button
        onClick={deleteRoom}
        disabled={loading}
        className="rounded-md bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-200 disabled:opacity-60"
      >
        Delete
      </button>
    </div>
  );
}
