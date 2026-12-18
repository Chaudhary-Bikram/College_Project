"use client";

import { useState } from "react";

type Props = {
  label: string;
  urls: string[];
  onChange: (urls: string[]) => void;
  max?: number;
};

export default function MultiPhotoUpload({ label, urls, onChange, max = 8 }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFiles = async (files: FileList) => {
    setUploading(true);
    setError("");
    try {
      const remaining = max - urls.length;
      const toUpload = Array.from(files).slice(0, Math.max(0, remaining));

      const uploaded: string[] = [];
      for (const file of toUpload) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Upload failed");
        uploaded.push(data.url);
      }
      onChange([...urls, ...uploaded]);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  };

  const removeAt = (index: number) => {
    onChange(urls.filter((_, i) => i !== index));
  };

  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-ink/60">
        {label} ({urls.length}/{max})
      </label>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {urls.map((url, i) => (
          <div key={url + i} className="relative aspect-square overflow-hidden rounded-md border border-slate-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => removeAt(i)}
              className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-xs text-white"
              aria-label="Remove photo"
            >
              ✕
            </button>
          </div>
        ))}

        {urls.length < max && (
          <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-slate-200 text-center hover:border-primary">
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) handleFiles(e.target.files);
              }}
            />
            <span className="text-xl">{uploading ? "…" : "+"}</span>
            <span className="px-1 text-[10px] text-ink/50">{uploading ? "Uploading" : "Add photo"}</span>
          </label>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {urls.length === 0 && !uploading && (
        <p className="mt-1 text-xs text-ink/40">At least one photo is required.</p>
      )}
    </div>
  );
}
