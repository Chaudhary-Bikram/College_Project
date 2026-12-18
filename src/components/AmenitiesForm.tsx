"use client";

export type AmenitiesState = {
  waterIncluded: boolean;
  electricityIncluded: boolean;
  wifi: boolean;
  parking: string;
  bathroom: string;
  kitchen: string;
  balcony: boolean;
  waterTank24Hr: boolean;
  solarWater: boolean;
  cctv: boolean;
  securityGuard: boolean;
  lift: boolean;
  petFriendly: boolean;
  laundry: boolean;
  nearbyBusStopM: string; // kept as string for the input; parsed on submit
};

export const DEFAULT_AMENITIES: AmenitiesState = {
  waterIncluded: false,
  electricityIncluded: false,
  wifi: false,
  parking: "None",
  bathroom: "Attached",
  kitchen: "Private",
  balcony: false,
  waterTank24Hr: false,
  solarWater: false,
  cctv: false,
  securityGuard: false,
  lift: false,
  petFriendly: false,
  laundry: false,
  nearbyBusStopM: "",
};

/** Converts form state into the API payload shape (nearbyBusStopM as number|undefined). */
export function amenitiesToPayload(a: AmenitiesState) {
  return {
    waterIncluded: a.waterIncluded,
    electricityIncluded: a.electricityIncluded,
    wifi: a.wifi,
    parking: a.parking,
    bathroom: a.bathroom,
    kitchen: a.kitchen,
    balcony: a.balcony,
    waterTank24Hr: a.waterTank24Hr,
    solarWater: a.solarWater,
    cctv: a.cctv,
    securityGuard: a.securityGuard,
    lift: a.lift,
    petFriendly: a.petFriendly,
    laundry: a.laundry,
    nearbyBusStopM: a.nearbyBusStopM ? Number(a.nearbyBusStopM) : undefined,
  };
}

const BOOLEAN_FIELDS: { key: keyof AmenitiesState; label: string }[] = [
  { key: "wifi", label: "Wi-Fi" },
  { key: "balcony", label: "Balcony" },
  { key: "waterTank24Hr", label: "24hr Water Tank" },
  { key: "solarWater", label: "Solar Water" },
  { key: "cctv", label: "CCTV" },
  { key: "securityGuard", label: "Security Guard" },
  { key: "lift", label: "Lift" },
  { key: "petFriendly", label: "Pet Friendly" },
  { key: "laundry", label: "Laundry" },
];

type Props = {
  value: AmenitiesState;
  onChange: (next: AmenitiesState) => void;
};

export default function AmenitiesForm({ value, onChange }: Props) {
  const set = <K extends keyof AmenitiesState>(key: K, v: AmenitiesState[K]) =>
    onChange({ ...value, [key]: v });

  return (
    <div>
      <label className="mb-2 block text-xs font-medium text-ink/60">Amenities</label>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <label className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm">
          <input
            type="checkbox"
            checked={value.waterIncluded}
            onChange={(e) => set("waterIncluded", e.target.checked)}
          />
          Water included
        </label>
        <label className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm">
          <input
            type="checkbox"
            checked={value.electricityIncluded}
            onChange={(e) => set("electricityIncluded", e.target.checked)}
          />
          Electricity included
        </label>
        {BOOLEAN_FIELDS.map((f) => (
          <label key={f.key} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm">
            <input
              type="checkbox"
              checked={value[f.key] as boolean}
              onChange={(e) => set(f.key, e.target.checked as any)}
            />
            {f.label}
          </label>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs text-ink/50">Parking</label>
          <select
            value={value.parking}
            onChange={(e) => set("parking", e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            {["None", "Bike", "Car"].map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-ink/50">Bathroom</label>
          <select
            value={value.bathroom}
            onChange={(e) => set("bathroom", e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            {["Attached", "Separate", "Common"].map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-ink/50">Kitchen</label>
          <select
            value={value.kitchen}
            onChange={(e) => set("kitchen", e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            {["Private", "Shared"].map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-ink/50">Nearby bus stop (m)</label>
          <input
            type="number"
            value={value.nearbyBusStopM}
            onChange={(e) => set("nearbyBusStopM", e.target.value)}
            placeholder="e.g. 200"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
      </div>
    </div>
  );
}
