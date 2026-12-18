"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KATHMANDU_VALLEY_MUNICIPALITIES, ROOM_CATEGORY_LABELS, COMMON_AMENITIES } from "@/types";
import LocationPicker from "./LocationPicker";

export interface ListingFormValues {
  title: string;
  description: string;
  category: string;
  hostelType?: string;
  sharingType?: string;
  rentAmount: number;
  waterElectricity: string;
  parkingAvailable: boolean;
  bathroomType: string;
  otherAmenities: string[];
  municipality: string;
  wardNumber?: number;
  tole: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
  images: string[];
}

const DEFAULTS: ListingFormValues = {
  title: "",
  description: "",
  category: "ROOM_SINGLE",
  rentAmount: 0,
  waterElectricity: "EXCLUDED",
  parkingAvailable: false,
  bathroomType: "COMMON",
  otherAmenities: [],
  municipality: KATHMANDU_VALLEY_MUNICIPALITIES[0],
  tole: "",
  images: []
};

export default function ListingForm({
  initialValues,
  listingId
}: {
  initialValues?: Partial<ListingFormValues>;
  listingId?: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState<ListingFormValues>({ ...DEFAULTS, ...initialValues });
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function update<K extends keyof ListingFormValues>(key: K, value: ListingFormValues[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleAmenity(name: string) {
    setForm((f) => ({
      ...f,
      otherAmenities: f.otherAmenities.includes(name)
        ? f.otherAmenities.filter((a) => a !== name)
        : [...f.otherAmenities, name]
    }));
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setError("");
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const body = new FormData();
        body.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        uploaded.push(data.url);
      }
      update("images", [...form.images, ...uploaded]);
    } catch (err: any) {
      setError(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function removeImage(url: string) {
    update("images", form.images.filter((i) => i !== url));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await fetch(listingId ? `/api/rooms/${listingId}` : "/api/rooms", {
        method: listingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push("/dashboard/owner");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Could not save listing.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <div className="bg-red-50 text-red-700 text-sm rounded-lg p-3">{error}</div>}

      <div className="card p-5 space-y-4">
        <h2 className="font-semibold">Basic Details</h2>
        <div>
          <label className="text-sm font-medium text-gray-700">Title</label>
          <input className="input mt-1" required value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="e.g. Sunny single room near Patan Durbar Square" />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700">Description</label>
          <textarea className="input mt-1" rows={4} required minLength={20} value={form.description} onChange={(e) => update("description", e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Category</label>
            <select className="input mt-1" value={form.category} onChange={(e) => update("category", e.target.value)}>
              {Object.entries(ROOM_CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Monthly Rent (NPR)</label>
            <input className="input mt-1" type="number" required min={1} value={form.rentAmount || ""} onChange={(e) => update("rentAmount", Number(e.target.value))} />
          </div>
        </div>

        {form.category === "HOSTEL" && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Hostel Type</label>
              <select className="input mt-1" value={form.hostelType ?? "COED"} onChange={(e) => update("hostelType", e.target.value)}>
                <option value="GIRLS">Girls</option>
                <option value="BOYS">Boys</option>
                <option value="COED">Co-ed</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Sharing Type</label>
              <select className="input mt-1" value={form.sharingType ?? "SINGLE_SITTER"} onChange={(e) => update("sharingType", e.target.value)}>
                <option value="SINGLE_SITTER">Single Sitter</option>
                <option value="DOUBLE_SITTER">Double Sitter</option>
                <option value="TRIPLE_SITTER">Triple Sitter</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="card p-5 space-y-4">
        <h2 className="font-semibold">Amenities</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Water & Electricity</label>
            <select className="input mt-1" value={form.waterElectricity} onChange={(e) => update("waterElectricity", e.target.value)}>
              <option value="INCLUDED">Included in rent</option>
              <option value="EXCLUDED">Billed separately</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Bathroom</label>
            <select className="input mt-1" value={form.bathroomType} onChange={(e) => update("bathroomType", e.target.value)}>
              <option value="ATTACHED">Attached / Separate</option>
              <option value="COMMON">Common</option>
            </select>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" checked={form.parkingAvailable} onChange={(e) => update("parkingAvailable", e.target.checked)} />
          Parking available
        </label>
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-2">Other Amenities</label>
          <div className="flex flex-wrap gap-2">
            {COMMON_AMENITIES.map((a) => (
              <button
                type="button"
                key={a}
                onClick={() => toggleAmenity(a)}
                className={`text-xs px-3 py-1.5 rounded-full border ${form.otherAmenities.includes(a) ? "bg-primary-600 text-white border-primary-600" : "border-gray-300 text-gray-600"}`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card p-5 space-y-4">
        <h2 className="font-semibold">Location (Kathmandu Valley)</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Municipality</label>
            <select className="input mt-1" value={form.municipality} onChange={(e) => update("municipality", e.target.value)}>
              {KATHMANDU_VALLEY_MUNICIPALITIES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Ward Number (optional)</label>
            <input className="input mt-1" type="number" value={form.wardNumber ?? ""} onChange={(e) => update("wardNumber", Number(e.target.value))} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Tole / Street</label>
            <input className="input mt-1" required value={form.tole} onChange={(e) => update("tole", e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Landmark (optional)</label>
            <input className="input mt-1" value={form.landmark ?? ""} onChange={(e) => update("landmark", e.target.value)} />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-2">Pin on Map (optional but recommended)</label>
          <LocationPicker
            latitude={form.latitude}
            longitude={form.longitude}
            onChange={(lat, lng) => setForm((f) => ({ ...f, latitude: lat, longitude: lng }))}
          />
        </div>
      </div>

      <div className="card p-5 space-y-4">
        <h2 className="font-semibold">Photos</h2>
        <input type="file" accept="image/*" multiple onChange={handleFileChange} disabled={uploading} />
        {uploading && <p className="text-sm text-gray-500">Uploading...</p>}
        <div className="flex flex-wrap gap-2">
          {form.images.map((url) => (
            <div key={url} className="relative w-24 h-24 rounded-lg overflow-hidden border">
              <img src={url} alt="" className="w-full h-full object-cover" />
              <button type="button" onClick={() => removeImage(url)} className="absolute top-0 right-0 bg-black/60 text-white text-xs px-1.5 rounded-bl">✕</button>
            </div>
          ))}
        </div>
      </div>

      <button className="btn-primary w-full" disabled={saving || uploading}>
        {saving ? "Saving..." : listingId ? "Save Changes" : "Submit for Review"}
      </button>
      <p className="text-xs text-gray-500 text-center">
        New and edited listings are reviewed by GharSewa admins before appearing in search results.
      </p>
    </form>
  );
}
