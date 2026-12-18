"use client";

import { useState } from "react";

type Props = {
  label: string;
  value: string; // uploaded URL, empty if none yet
  onChange: (url: string) => void;
  accept?: string;
};

export default function FileUploadInput({ label, value, onChange, accept = "image/*,.pdf" }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file: File) => {
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      onChange(data.url);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-ink/60">{label}</label>

      {value ? (
        <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
          {value.match(/\.(png|jpe?g|webp|gif)$/i) || !value.endsWith(".pdf") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt={label} className="h-16 w-16 rounded-md object-cover" />
          ) : (
            <span className="text-2xl">📄</span>
          )}
          <div className="flex-1 text-xs text-ink/60">Uploaded</div>
          <button
            type="button"
            onClick={() => onChange("")}
            className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium hover:bg-slate-200"
          >
            Replace
          </button>
        </div>
      ) : (
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 px-4 py-6 text-center hover:border-primary">
          <input
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          <span className="text-sm text-ink/60">{uploading ? "Uploading..." : "Click to upload from your device"}</span>
          <span className="mt-1 text-xs text-ink/40">JPG, PNG, or PDF — up to 8MB</span>
        </label>
      )}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
