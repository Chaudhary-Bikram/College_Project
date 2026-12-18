"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import FileUploadInput from "@/components/FileUploadInput";

type OwnerVerification = {
  verificationStatus: "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED";
  verificationRemarks: string | null;
  idType: "CITIZENSHIP" | "NID" | null;
  idFrontUrl: string | null;
  idBackUrl: string | null;
  secondDocUrl: string | null;
};

export default function OwnerVerifyPage() {
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [existing, setExisting] = useState<OwnerVerification | null>(null);
  const [idType, setIdType] = useState<"CITIZENSHIP" | "NID">("CITIZENSHIP");
  const [idFrontUrl, setIdFrontUrl] = useState("");
  const [idBackUrl, setIdBackUrl] = useState("");
  const [secondDocUrl, setSecondDocUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => setExisting(d.user?.ownerProfile ?? null))
      .finally(() => setLoaded(true));
  }, []);

  const submit = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/owners/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idType, idFrontUrl, idBackUrl, secondDocUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Submission failed");
      router.push("/dashboard/owner");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!loaded) return <div className="mx-auto max-w-lg px-4 py-10 text-sm text-ink/60">Loading...</div>;

  if (existing?.verificationStatus === "VERIFIED") {
    return (
      <div className="mx-auto max-w-lg px-4 py-10">
        <h1 className="font-display text-2xl font-semibold">Owner verification</h1>
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <p className="font-medium text-emerald-700">✓ You're verified</p>
          <p className="mt-1 text-sm text-emerald-700/80">
            Your identity and registration documents have been approved.
          </p>
        </div>
        <DocPreview title="Submitted documents" existing={existing} />
      </div>
    );
  }

  if (existing?.verificationStatus === "PENDING") {
    return (
      <div className="mx-auto max-w-lg px-4 py-10">
        <h1 className="font-display text-2xl font-semibold">Owner verification</h1>
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <p className="font-medium text-amber-700">Under review</p>
          <p className="mt-1 text-sm text-amber-700/80">
            Your documents were submitted and are awaiting admin review.
          </p>
        </div>
        <DocPreview title="Submitted documents" existing={existing} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">Owner verification</h1>
      <p className="mt-1 text-sm text-ink/60">Two steps: a government ID, then a registration document.</p>

      {existing?.verificationStatus === "REJECTED" && existing.verificationRemarks && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <p className="font-medium">Previously declined</p>
          <p className="mt-0.5">{existing.verificationRemarks}</p>
        </div>
      )}

      <div className="mt-6 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <p className="font-medium text-ink">Step 1 — ID verification</p>
          <p className="mt-1 text-xs text-ink/50">Choose your ID type and upload clear photos of both sides.</p>

          <div className="mt-3 flex gap-2">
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

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FileUploadInput label="Front side" value={idFrontUrl} onChange={setIdFrontUrl} accept="image/*" />
            <FileUploadInput label="Back side" value={idBackUrl} onChange={setIdBackUrl} accept="image/*" />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <p className="font-medium text-ink">Step 2 — Registration document</p>
          <p className="mt-1 text-xs text-ink/50">
            House ownership certificate, business registration, or similar.
          </p>
          <div className="mt-3">
            <FileUploadInput label="Registration document" value={secondDocUrl} onChange={setSecondDocUrl} />
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          onClick={submit}
          disabled={loading || !idFrontUrl || !idBackUrl || !secondDocUrl}
          className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark disabled:opacity-60"
        >
          {loading ? "Submitting..." : "Submit for review"}
        </button>
      </div>
    </div>
  );
}

function DocPreview({ title, existing }: { title: string; existing: OwnerVerification }) {
  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-1 text-xs text-ink/50">
        ID type: {existing.idType === "NID" ? "National ID" : "Citizenship"}
      </p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {[existing.idFrontUrl, existing.idBackUrl, existing.secondDocUrl].filter(Boolean).map((url, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} src={url!} alt="Verification document" className="aspect-square w-full rounded-md object-cover" />
        ))}
      </div>
    </div>
  );
}
