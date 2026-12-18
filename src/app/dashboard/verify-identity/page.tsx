"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import FileUploadInput from "@/components/FileUploadInput";

type IdentityInfo = {
  identityVerificationStatus: "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED";
};

export default function VerifyIdentityPage() {
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState<IdentityInfo["identityVerificationStatus"]>("UNVERIFIED");
  const [idType, setIdType] = useState<"CITIZENSHIP" | "NID">("CITIZENSHIP");
  const [idFrontUrl, setIdFrontUrl] = useState("");
  const [idBackUrl, setIdBackUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => setStatus(d.user?.identityVerificationStatus ?? "UNVERIFIED"))
      .finally(() => setLoaded(true));
  }, []);

  const submit = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/identity-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idType, idFrontUrl, idBackUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Submission failed");
      router.push("/dashboard/customer");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!loaded) return <div className="mx-auto max-w-lg px-4 py-10 text-sm text-ink/60">Loading...</div>;

  if (status === "VERIFIED") {
    return (
      <div className="mx-auto max-w-lg px-4 py-10">
        <h1 className="font-display text-2xl font-semibold">Identity verification</h1>
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <p className="font-medium text-emerald-700">✓ You're verified</p>
          <p className="mt-1 text-sm text-emerald-700/80">
            Homeowners can see your verified badge on booking requests.
          </p>
        </div>
      </div>
    );
  }

  if (status === "PENDING") {
    return (
      <div className="mx-auto max-w-lg px-4 py-10">
        <h1 className="font-display text-2xl font-semibold">Identity verification</h1>
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <p className="font-medium text-amber-700">Under review</p>
          <p className="mt-1 text-sm text-amber-700/80">Your documents are awaiting admin review.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">Identity verification</h1>
      <p className="mt-1 text-sm text-ink/60">
        Verified customers get a trust badge homeowners can see on booking requests.
      </p>
      {status === "REJECTED" && (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          Your previous submission was declined. Please re-submit clear, valid documents.
        </p>
      )}

      <div className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex gap-2">
          {(["CITIZENSHIP", "NID"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setIdType(t)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
                idType === t ? "border-primary bg-primary/10 text-primary" : "border-slate-200"
              }`}
            >
              {t === "CITIZENSHIP" ? "Citizenship" : "National ID (NID)"}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FileUploadInput label="Front side" value={idFrontUrl} onChange={setIdFrontUrl} accept="image/*" />
          <FileUploadInput label="Back side" value={idBackUrl} onChange={setIdBackUrl} accept="image/*" />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          onClick={submit}
          disabled={loading || !idFrontUrl || !idBackUrl}
          className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark disabled:opacity-60"
        >
          {loading ? "Submitting..." : "Submit for review"}
        </button>
      </div>
    </div>
  );
}
