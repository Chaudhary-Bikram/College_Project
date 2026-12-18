"use client";

import { useState } from "react";

type Props = {
  onApprove: () => Promise<void>;
  onDecline: (remarks?: string) => Promise<void>;
  requireRemarks?: boolean;
};

export default function DecisionButtons({ onApprove, onDecline, requireRemarks }: Props) {
  const [showRemarks, setShowRemarks] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState(false);

  const approve = async () => {
    setLoading(true);
    await onApprove();
    setLoading(false);
  };

  const decline = async () => {
    if (requireRemarks && !remarks.trim()) return;
    setLoading(true);
    await onDecline(remarks || undefined);
    setLoading(false);
    setShowRemarks(false);
    setRemarks("");
  };

  if (showRemarks) {
    return (
      <div className="w-full max-w-xs space-y-2">
        <textarea
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          placeholder="Reason for declining (shown to the user)"
          rows={2}
          className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs"
          autoFocus
        />
        <div className="flex gap-2">
          <button
            onClick={decline}
            disabled={loading || (requireRemarks && !remarks.trim())}
            className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-60"
          >
            Confirm decline
          </button>
          <button
            onClick={() => setShowRemarks(false)}
            disabled={loading}
            className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-medium hover:bg-slate-200"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={approve}
        disabled={loading}
        className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
      >
        Approve
      </button>
      <button
        onClick={() => (requireRemarks ? setShowRemarks(true) : decline())}
        disabled={loading}
        className="rounded-md bg-red-100 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-200 disabled:opacity-60"
      >
        Decline
      </button>
    </div>
  );
}
