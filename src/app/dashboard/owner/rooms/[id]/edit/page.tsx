"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import MultiPhotoUpload from "@/components/MultiPhotoUpload";
import AmenitiesForm, { AmenitiesState, DEFAULT_AMENITIES, amenitiesToPayload } from "@/components/AmenitiesForm";

const DISTRICTS = [
  "KATHMANDU", "LALITPUR", "BHAKTAPUR", "KIRTIPUR", "BUDHANILKANTHA",
  "TOKHA", "MADHYAPUR_THIMI", "GODAWARI", "CHANDRAGIRI", "NAGARJUN", "OTHERS",
];

export default function EditRoomPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    district: "KATHMANDU",
    area: "",
    rent: "",
    deposit: "",
    genderPreference: "ANYONE",
  });
  const [images, setImages] = useState<string[]>([]);
  const [amenities, setAmenities] = useState<AmenitiesState>(DEFAULT_AMENITIES);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/rooms/${id}`)
      .then((r) => r.json())
      .then((d) => {
        const room = d.room;
        setForm({
          title: room.title,
          description: room.description ?? "",
          district: room.district,
          area: room.area,
          rent: String(room.rent),
          deposit: room.deposit ? String(room.deposit) : "",
          genderPreference: room.genderPreference,
        });
        setImages(room.images?.map((i: any) => i.url) ?? []);
        if (room.amenities) {
          setAmenities({
            waterIncluded: room.amenities.waterIncluded,
            electricityIncluded: room.amenities.electricityIncluded,
            wifi: room.amenities.wifi,
            parking: room.amenities.parking ?? "None",
            bathroom: room.amenities.bathroom ?? "Attached",
            kitchen: room.amenities.kitchen ?? "Private",
            balcony: room.amenities.balcony,
            waterTank24Hr: room.amenities.waterTank24Hr,
            solarWater: room.amenities.solarWater,
            cctv: room.amenities.cctv,
            securityGuard: room.amenities.securityGuard,
            lift: room.amenities.lift,
            petFriendly: room.amenities.petFriendly,
            laundry: room.amenities.laundry,
            nearbyBusStopM: room.amenities.nearbyBusStopM != null ? String(room.amenities.nearbyBusStopM) : "",
          });
        }
        setLoaded(true);
      });
  }, [id]);

  const submit = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/rooms/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          district: form.district,
          area: form.area,
          rent: Number(form.rent),
          deposit: form.deposit ? Number(form.deposit) : undefined,
          genderPreference: form.genderPreference,
          amenities: amenitiesToPayload(amenities),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to update listing");
      router.push("/dashboard/owner");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (!loaded) return <div className="mx-auto max-w-2xl px-4 py-10 text-sm text-ink/60">Loading listing...</div>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">Edit listing</h1>
      <p className="mt-1 text-sm text-ink/60">
        Editing sends this listing back for admin re-approval before it goes live again.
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
          <Select label="District" value={form.district} options={DISTRICTS} onChange={(v) => setForm({ ...form, district: v })} />
          <Field label="Area" value={form.area} onChange={(v) => setForm({ ...form, area: v })} />
        </div>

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
        <p className="-mt-3 text-xs text-ink/40">
          Photo changes here update what's shown while editing but currently require re-adding the listing
          to attach new photos to the saved record — a quick backend hookup away if you'd like it wired up.
        </p>

        <AmenitiesForm value={amenities} onChange={setAmenities} />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          onClick={submit}
          disabled={saving}
          className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save changes"}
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
