"use client";

import { useEffect, useState } from "react";

interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: { fullName: string };
}

function Stars({ value }: { value: number }) {
  return (
    <span className="text-amber-500 text-sm">
      {"★".repeat(Math.round(value))}
      <span className="text-gray-300">{"★".repeat(5 - Math.round(value))}</span>
    </span>
  );
}

export default function ReviewList({ listingId, refreshKey }: { listingId: string; refreshKey?: number }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [average, setAverage] = useState(0);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/reviews?listingId=${listingId}`)
      .then((r) => r.json())
      .then((d) => {
        setReviews(d.reviews ?? []);
        setAverage(d.averageRating ?? 0);
        setCount(d.reviewCount ?? 0);
      })
      .finally(() => setLoading(false));
  }, [listingId, refreshKey]);

  if (loading) return <p className="text-sm text-gray-500">Loading reviews...</p>;

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <Stars value={average} />
        <span className="font-semibold">{average ? average.toFixed(1) : "No ratings yet"}</span>
        {count > 0 && <span className="text-sm text-gray-500">({count} review{count > 1 ? "s" : ""})</span>}
      </div>

      {reviews.length === 0 ? (
        <p className="text-sm text-gray-500">Be the first to review this room after your stay.</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="border-b border-gray-100 pb-3 last:border-0">
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">{r.user.fullName}</span>
                <Stars value={r.rating} />
              </div>
              <p className="text-sm text-gray-600 mt-1">{r.comment}</p>
              <p className="text-xs text-gray-400 mt-1">{new Date(r.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
