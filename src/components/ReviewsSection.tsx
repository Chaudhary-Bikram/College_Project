"use client";

import { useState } from "react";
import ReviewList from "./ReviewList";
import ReviewForm from "./ReviewForm";

export default function ReviewsSection({ listingId }: { listingId: string }) {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="card p-5">
      <h2 className="font-semibold mb-3">Reviews</h2>
      <ReviewList listingId={listingId} refreshKey={refreshKey} />
      <ReviewForm listingId={listingId} onSubmitted={() => setRefreshKey((k) => k + 1)} />
    </div>
  );
}
