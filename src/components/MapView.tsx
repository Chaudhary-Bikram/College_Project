"use client";

import { useEffect, useState } from "react";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";

const LIBRARIES: ("places")[] = ["places"];
const containerStyle = { width: "100%", height: "260px", borderRadius: "0.75rem" };

const NEARBY_TYPES = [
  { type: "school", label: "Schools" },
  { type: "hospital", label: "Hospitals" },
  { type: "bus_station", label: "Bus Stops" },
  { type: "restaurant", label: "Restaurants" }
];

export default function MapView({ latitude, longitude, title }: { latitude: number; longitude: number; title: string }) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const { isLoaded } = useJsApiLoader({ googleMapsApiKey: apiKey ?? "", libraries: LIBRARIES });
  const [nearby, setNearby] = useState<Record<string, google.maps.places.PlaceResult[]>>({});

  useEffect(() => {
    if (!isLoaded || !apiKey) return;
    const map = new google.maps.Map(document.createElement("div"));
    const service = new google.maps.places.PlacesService(map);

    NEARBY_TYPES.forEach(({ type }) => {
      service.nearbySearch(
        { location: { lat: latitude, lng: longitude }, radius: 1200, type },
        (results, status) => {
          if (status === google.maps.places.PlacesServiceStatus.OK && results) {
            setNearby((prev) => ({ ...prev, [type]: results.slice(0, 3) }));
          }
        }
      );
    });
  }, [isLoaded, apiKey, latitude, longitude]);

  if (!apiKey) {
    return (
      <p className="text-sm text-gray-500 bg-gray-50 border border-dashed border-gray-300 rounded-lg p-4">
        Map unavailable — set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to show the location and nearby places.
      </p>
    );
  }

  if (!isLoaded) return <div className="h-[260px] bg-gray-100 rounded-xl animate-pulse" />;

  return (
    <div className="space-y-3">
      <GoogleMap mapContainerStyle={containerStyle} center={{ lat: latitude, lng: longitude }} zoom={16}>
        <Marker position={{ lat: latitude, lng: longitude }} title={title} />
      </GoogleMap>

      {Object.keys(nearby).length > 0 && (
        <div className="grid grid-cols-2 gap-3 text-sm">
          {NEARBY_TYPES.map(({ type, label }) =>
            nearby[type]?.length ? (
              <div key={type}>
                <p className="font-medium text-gray-700 mb-1">{label}</p>
                <ul className="text-gray-500 space-y-0.5">
                  {nearby[type].map((p, i) => (
                    <li key={i} className="truncate">{p.name}</li>
                  ))}
                </ul>
              </div>
            ) : null
          )}
        </div>
      )}
    </div>
  );
}
