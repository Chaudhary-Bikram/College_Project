"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import MapLocationPicker from "@/components/MapLocationPicker";
import MultiPhotoUpload from "@/components/MultiPhotoUpload";
import AmenitiesForm, { AmenitiesState, DEFAULT_AMENITIES, amenitiesToPayload } from "@/components/AmenitiesForm";

const DISTRICTS = [
  "KATHMANDU", "LALITPUR", "BHAKTAPUR", "KIRTIPUR", "BUDHANILKANTHA",
  "TOKHA", "MADHYAPUR_THIMI", "GODAWARI", "CHANDRAGIRI", "NAGARJUN", "OTHERS",
];

const HOMEOWNER_CATEGORIES = ["ROOM", "BK", "BKH", "APARTMENT", "FULL_FURNISHED", "OFFICE_SPACE"];
const HOSTELOWNER_CATEGORIES = ["HOSTEL"];

export default function AddRoomPage() {
  const router = useRouter();
  const [ownerType, setOwnerType] = useState<"HOMEOWNER" | "HOSTELOWNER" | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    district: "KATHMANDU",
    area: "",
    rent: "",
    deposit: "",
    genderPreference: "ANYONE",
  });
  const [images, setImages] = useState<string[]>([]);
  const [amenities, setAmenities] = useState<AmenitiesState>(DEFAULT_AMENITIES);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => {
        const type = d.user?.ownerProfile?.ownerType ?? "HOMEOWNER";
        setOwnerType(type);
        setForm((f) => ({ ...f, category: type === "HOSTELOWNER" ? "HOSTEL" : "ROOM" }));
      });
  }, []);

  const categories = ownerType === "HOSTELOWNER" ? HOSTELOWNER_CATEGORIES : HOMEOWNER_CATEGORIES;

  const submit = async () => {
    if (images.length === 0) {
      setError("Please upload at least one photo");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          category: form.category,
          district: form.district,
          area: form.area,
          rent: Number(form.rent),
          deposit: form.deposit ? Number(form.deposit) : undefined,
          genderPreference: form.genderPreference,
          latitude: latitude ?? undefined,
          longitude: longitude ?? undefined,
          images,
          amenities: amenitiesToPayload(amenities),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create listing");
      router.push("/dashboard/owner");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">
        Add a {ownerType === "HOSTELOWNER" ? "hostel" : "room"} listing
      </h1>
      <p className="mt-1 text-sm text-ink/60">
        {ownerType === "HOSTELOWNER"
          ? "Hostel owners can only list Hostel category listings."
          : "Homeowners can list Room, BK, BKH, Apartment, Full Furnished, and Office Space."}{" "}
        Submitted listings are reviewed by an admin before going live.
      </p>

      <div className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <Field label="Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
        <div>
          <label className="mb-1 block text-xs font-medium text-ink/60">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Select label="Category" value={form.category} options={categories} onChange={(v) => setForm({ ...form, category: v })} />
          <Select label="District" value={form.district} options={DISTRICTS} onChange={(v) => setForm({ ...form, district: v })} />
        </div>

        <Field label="Area (e.g. New Baneshwor)" value={form.area} onChange={(v) => setForm({ ...form, area: v })} />

        <div className="grid grid-cols-2 gap-3">
          <Field label="Rent (NPR/month)" value={form.rent} onChange={(v) => setForm({ ...form, rent: v })} type="number" />
          <Field label="Deposit (NPR)" value={form.deposit} onChange={(v) => setForm({ ...form, deposit: v })} type="number" />
        </div>

        <Select
          label="Gender preference"
          value={form.genderPreference}
          options={["FAMILY", "BOYS", "GIRLS", "ANYONE"]}
          onChange={(v) => setForm({ ...form, genderPreference: v })}
        />

        <MultiPhotoUpload label="Room photos" urls={images} onChange={setImages} />

        <AmenitiesForm value={amenities} onChange={setAmenities} />

        <div>
          <label className="mb-1 block text-xs font-medium text-ink/60">Location on map</label>
          <MapLocationPicker
            latitude={latitude}
            longitude={longitude}
            onChange={(lat, lng) => {
              setLatitude(lat);
              setLongitude(lng);
            }}
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          onClick={submit}
          disabled={loading || !form.category}
          className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark disabled:opacity-60"
        >
          {loading ? "Submitting..." : "Submit listing"}
        </button>
      </div>
    </div>
  );
}

function Field({
  label, value, onChange, type = "text",
}: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-ink/60">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
      />
    </div>
  );
}

function Select({
  label, value, onChange, options,
}: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-ink/60">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
      >
        {options.map((o) => (
          <option key={o} value={o}>{o.replace(/_/g, " ")}</option>
        ))}
      </select>
    </div>
  );
}
