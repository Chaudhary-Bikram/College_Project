"use client";

import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";

export default function ForcePasswordResetPage() {
  const { data: session, status } = useSession();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    setError("");
    const res = await fetch("/api/profile/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error);
    setDone(true);
    setTimeout(() => signOut({ callbackUrl: "/login" }), 1500);
  };

  const Shell = ({ children }: { children: React.ReactNode }) => (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-primary/5 to-surface px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">{children}</div>
    </div>
  );

  if (status === "loading") return null;

  if (!session) {
    return (
      <Shell>
        <p className="text-sm text-ink/60">
          Please <Link href="/login" className="text-primary underline">log in</Link> first.
        </p>
      </Shell>
    );
  }

  if (done) {
    return (
      <Shell>
        <p className="text-center font-medium text-primary">Password updated. Redirecting to login...</p>
      </Shell>
    );
  }

  return (
    <Shell>
      <Link href="/" className="font-display text-2xl font-semibold text-primary">GharSewa</Link>
      <h1 className="mt-6 font-display text-2xl font-semibold text-ink">Set a new password</h1>
      <p className="mt-1 text-sm text-ink/60">
        Your account was created (or reset) by an administrator with a temporary password. Please set your
        own password to continue.
      </p>

      <div className="mt-6 space-y-3">
        <input
          type="password"
          placeholder="Temporary password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
        />
        <input
          type="password"
          placeholder="New password (min 8 characters)"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          onClick={submit}
          disabled={loading || !currentPassword || newPassword.length < 8}
          className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark disabled:opacity-60"
        >
          {loading ? "Updating..." : "Set new password"}
        </button>
      </div>
    </Shell>
  );
}
