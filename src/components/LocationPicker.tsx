"use client";

import { useCallback, useState } from "react";
import { GoogleMap, Marker, Autocomplete, useJsApiLoader } from "@react-google-maps/api";

const LIBRARIES: ("places")[] = ["places"];
const KATHMANDU_CENTER = { lat: 27.7172, lng: 85.3240 };
const containerStyle = { width: "100%", height: "280px", borderRadius: "0.75rem" };

export default function LocationPicker({
  latitude,
  longitude,
  onChange
}: {
  latitude?: number;
  longitude?: number;
  onChange: (lat: number, lng: number) => void;
}) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: apiKey ?? "",
    libraries: LIBRARIES
  });

  const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);
  const position = latitude && longitude ? { lat: latitude, lng: longitude } : KATHMANDU_CENTER;

  const onPlaceChanged = useCallback(() => {
    if (!autocomplete) return;
    const place = autocomplete.getPlace();
    const loc = place.geometry?.location;
    if (loc) onChange(loc.lat(), loc.lng());
  }, [autocomplete, onChange]);

  if (!apiKey) {
    return (
      <p className="text-sm text-gray-500 bg-gray-50 border border-dashed border-gray-300 rounded-lg p-4">
        Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in your .env to enable the map location picker.
      </p>
    );
  }

  if (!isLoaded) return <div className="h-[280px] bg-gray-100 rounded-xl animate-pulse" />;

  return (
    <div className="space-y-2">
      <Autocomplete onLoad={setAutocomplete} onPlaceChanged={onPlaceChanged}>
        <input className="input" placeholder="Search an address to drop the pin..." />
      </Autocomplete>
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={position}
        zoom={latitude ? 16 : 12}
        onClick={(e) => {
          if (e.latLng) onChange(e.latLng.lat(), e.latLng.lng());
        }}
      >
        <Marker
          position={position}
          draggable
          onDragEnd={(e) => {
            if (e.latLng) onChange(e.latLng.lat(), e.latLng.lng());
          }}
        />
      </GoogleMap>
      <p className="text-xs text-gray-500">Click on the map or drag the pin to set the exact location.</p>
    </div>
  );
}
