"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function BookingForm({ roomId }: { roomId: string }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [visitDate, setVisitDate] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const submit = async () => {
    if (!session) {
      router.push("/login");
      return;
    }
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId,
          preferredVisitDate: visitDate ? new Date(visitDate).toISOString() : undefined,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to send request");
      setStatus("sent");
    } catch (e: any) {
      setStatus("error");
      setErrorMsg(e.message);
    }
  };

  if (status === "sent") {
    return (
      <div className="rounded-lg border border-primary/30 bg-primary/5 p-5 text-sm text-primary">
        Booking request sent. Track it from your dashboard.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 p-5">
      <p className="font-medium">Request a booking</p>
      <label className="mt-3 block text-xs text-ink/60">Preferred visit date</label>
      <input
        type="date"
        value={visitDate}
        onChange={(e) => setVisitDate(e.target.value)}
        className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
      />
      <label className="mt-3 block text-xs text-ink/60">Message to owner (optional)</label>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={3}
        className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
        placeholder="I'm interested in visiting this room..."
      />
      {status === "error" && <p className="mt-2 text-xs text-red-600">{errorMsg}</p>}
      <button
        onClick={submit}
        disabled={status === "loading"}
        className="mt-3 w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60"
      >
        {status === "loading" ? "Sending..." : "Send booking request"}
      </button>
    </div>
  );
}
