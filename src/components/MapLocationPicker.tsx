"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    L?: any;
  }
}

type Props = {
  latitude: number | null;
  longitude: number | null;
  onChange: (lat: number, lng: number) => void;
};

const KATHMANDU_CENTER: [number, number] = [27.7172, 85.324];
const LEAFLET_VERSION = "1.9.4";

function loadLeaflet(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.L) return resolve();

    // CSS (idempotent)
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = `https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist/leaflet.css`;
      document.head.appendChild(link);
    }

    const existing = document.getElementById("leaflet-js");
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject());
      return;
    }

    const script = document.createElement("script");
    script.id = "leaflet-js";
    script.src = `https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist/leaflet.js`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject();
    document.head.appendChild(script);
  });
}

export default function MapLocationPicker({ latitude, longitude, onChange }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markerInstance = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  useEffect(() => {
    loadLeaflet()
      .then(() => setReady(true))
      .catch(() => setFailed(true));
  }, []);

  useEffect(() => {
    if (!ready || !mapRef.current || !window.L || mapInstance.current) return;

    const L = window.L;
    const start: [number, number] =
      latitude && longitude ? [latitude, longitude] : KATHMANDU_CENTER;

    const map = L.map(mapRef.current).setView(start, 14);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker(start, { draggable: true }).addTo(map);

    marker.on("dragend", () => {
      const pos = marker.getLatLng();
      onChange(pos.lat, pos.lng);
    });

    map.on("click", (e: any) => {
      marker.setLatLng(e.latlng);
      onChange(e.latlng.lat, e.latlng.lng);
    });

    mapInstance.current = map;
    markerInstance.current = marker;

    // Fix sizing glitches when the map mounts inside a modal/flex layout
    setTimeout(() => map.invalidateSize(), 200);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  useEffect(() => {
    return () => {
      mapInstance.current?.remove();
      mapInstance.current = null;
    };
  }, []);

  const searchAddress = async () => {
    if (!searchQuery) return;
    setSearching(true);
    setSearchError("");
    try {
      // Nominatim — OpenStreetMap's free geocoding API, no key required.
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=np&q=${encodeURIComponent(
        searchQuery
      )}`;
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      const results = await res.json();
      if (!results?.length) throw new Error("Address not found");

      const lat = parseFloat(results[0].lat);
      const lng = parseFloat(results[0].lon);
      mapInstance.current?.setView([lat, lng], 16);
      markerInstance.current?.setLatLng([lat, lng]);
      onChange(lat, lng);
    } catch (e: any) {
      setSearchError(e.message ?? "Address not found");
    } finally {
      setSearching(false);
    }
  };

  if (failed) {
    // Leaflet failed to load (e.g. no network) — fall back to manual entry
    // so the form still works, though pin-on-map is the intended flow.
    return (
      <div className="space-y-2">
        <p className="text-xs text-amber-700">
          Map failed to load (check your internet connection). Enter coordinates manually, or leave blank.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            step="any"
            placeholder="Latitude"
            value={latitude ?? ""}
            onChange={(e) => onChange(Number(e.target.value), longitude ?? KATHMANDU_CENTER[1])}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            type="number"
            step="any"
            placeholder="Longitude"
            value={longitude ?? ""}
            onChange={(e) => onChange(latitude ?? KATHMANDU_CENTER[0], Number(e.target.value))}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-2 flex gap-2">
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), searchAddress())}
          placeholder="Search an address or area (e.g. New Baneshwor)"
          className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
        />
        <button
          type="button"
          onClick={searchAddress}
          disabled={searching || !searchQuery}
          className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium hover:bg-slate-200 disabled:opacity-60"
        >
          {searching ? "..." : "Find"}
        </button>
      </div>
      {searchError && <p className="mb-2 text-xs text-red-600">{searchError}</p>}

      {!ready && (
        <div className="flex h-64 w-full items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-sm text-ink/50">
          Loading map...
        </div>
      )}
      <div ref={mapRef} className={`h-64 w-full rounded-lg border border-slate-200 ${!ready ? "hidden" : ""}`} />

      <p className="mt-1 text-xs text-ink/50">Click on the map or drag the pin to set the exact location.</p>
      {latitude && longitude && (
        <p className="mt-1 text-xs text-ink/60">
          Pinned: {latitude.toFixed(5)}, {longitude.toFixed(5)}
        </p>
      )}
      <p className="mt-1 text-[10px] text-ink/30">Map data © OpenStreetMap contributors</p>
    </div>
  );
}
