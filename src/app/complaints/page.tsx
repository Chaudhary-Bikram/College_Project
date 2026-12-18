"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ComplaintsPage() {
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    const res = await fetch("/api/complaints", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, description })
    });

    if (res.status === 401) {
      router.push("/login");
      return;
    }

    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      setStatus("error");
      return;
    }
    setStatus("success");
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <div className="card p-8">
        <h1 className="text-2xl font-bold mb-1">Report a Problem</h1>
        <p className="text-sm text-gray-500 mb-6">
          Facing an issue with a listing, an owner, or a tenant? Let the GharSewa team know.
        </p>

        {status === "success" ? (
          <div className="bg-primary-50 text-primary-700 rounded-lg p-4 text-sm">
            Thanks — your complaint has been submitted. Our admin team will review it shortly.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="bg-red-50 text-red-700 text-sm rounded-lg p-3">{error}</div>}
            <div>
              <label className="text-sm font-medium text-gray-700">Subject</label>
              <input className="input mt-1" required value={subject} onChange={(e) => setSubject(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Description</label>
              <textarea className="input mt-1" rows={5} required value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <button className="btn-primary w-full" disabled={status === "loading"}>
              {status === "loading" ? "Submitting..." : "Submit Complaint"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
