"use client";

import { useState } from "react";

export default function ReviewForm({ listingId, onSubmitted }: { listingId: string; onSubmitted?: () => void }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) {
      setError("Please select a star rating.");
      return;
    }
    setStatus("loading");
    setError("");
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId, rating, comment })
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      setStatus("error");
      return;
    }
    setStatus("success");
    setComment("");
    setRating(0);
    onSubmitted?.();
  }

  if (status === "success") {
    return <div className="bg-primary-50 text-primary-700 text-sm rounded-lg p-3">Thanks for your review!</div>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 border-t border-gray-100 pt-4 mt-4">
      <p className="text-sm font-medium text-gray-700">Leave a review</p>
      {error && <div className="bg-red-50 text-red-700 text-xs rounded-lg p-2">{error}</div>}
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            type="button"
            key={n}
            onClick={() => setRating(n)}
            onMouseEnter={() => setHoverRating(n)}
            onMouseLeave={() => setHoverRating(0)}
            className="text-2xl leading-none"
          >
            <span className={(hoverRating || rating) >= n ? "text-amber-500" : "text-gray-300"}>★</span>
          </button>
        ))}
      </div>
      <textarea
        className="input"
        rows={3}
        required
        placeholder="How was your stay?"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <button className="btn-outline text-sm" disabled={status === "loading"}>
        {status === "loading" ? "Submitting..." : "Submit Review"}
      </button>
    </form>
  );
}
