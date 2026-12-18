"use client";

import { useState } from "react";
import OwnerRoomActions from "@/components/OwnerRoomActions";

type RoomRow = {
  id: string;
  title: string;
  rent: number;
  isApproved: boolean;
  isAvailable: boolean;
  viewCount: number;
  bookingCount: number;
  hasLocation: boolean;
};

export default function OwnerListingsTable({ rooms, previewCount = 6 }: { rooms: RoomRow[]; previewCount?: number }) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? rooms : rooms.slice(0, previewCount);

  if (rooms.length === 0) {
    return <p className="text-sm text-ink/60">You haven't listed any rooms yet.</p>;
  }

  return (
    <div>
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-ink/50">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Rent</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Views / Requests</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.id} className="border-t border-slate-100">
                <td className="px-4 py-3">
                  <p className="font-medium">{r.title}</p>
                  <p className="text-xs text-ink/50">
                    {r.isAvailable ? "Available" : "Occupied"}
                    {r.hasLocation ? " · Location pinned" : ""}
                  </p>
                </td>
                <td className="px-4 py-3">NPR {r.rent.toLocaleString()}/mo</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${r.isApproved ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                    {r.isApproved ? "Approved" : "Pending review"}
                  </span>
                </td>
                <td className="px-4 py-3">{r.viewCount} / {r.bookingCount}</td>
                <td className="px-4 py-3">
                  <OwnerRoomActions roomId={r.id} isAvailable={r.isAvailable} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {rooms.length > previewCount && (
        <button
          onClick={() => setShowAll((v) => !v)}
          className="mt-3 rounded-md bg-slate-100 px-4 py-2 text-sm font-medium hover:bg-slate-200"
        >
          {showAll ? "Show less" : `View all (${rooms.length})`}
        </button>
      )}
    </div>
  );
}
