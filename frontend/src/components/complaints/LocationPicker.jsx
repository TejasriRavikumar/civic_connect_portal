import { useState } from "react";
import { MapPin, LocateFixed, Loader2 } from "lucide-react";

export default function LocationPicker({ location, onLocationChange, onCoordsChange }) {
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");

  const reverseGeocode = async (latitude, longitude) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=14&addressdetails=1`,
        { headers: { "Accept-Language": "en" } }
      );
      if (!res.ok) throw new Error("Geocoding failed");
      const data = await res.json();
      const address = data.address || {};

      const locality =
        address.suburb || address.neighbourhood || address.village || address.town || address.city_district;
      const district = address.state_district || address.county || address.city;

      if (locality || district) {
        return [locality, district].filter(Boolean).join(", ");
      }
      return data.display_name || `Lat ${latitude.toFixed(4)}, Lng ${longitude.toFixed(4)}`;
    } catch {
      // Fall back to raw coordinates only if the geocoding call itself fails
      return `Lat ${latitude.toFixed(4)}, Lng ${longitude.toFixed(4)}`;
    }
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation isn't supported on this device.");
      return;
    }
    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        onCoordsChange(latitude, longitude);
        const readableLocation = await reverseGeocode(latitude, longitude);
        onLocationChange(readableLocation);
        setLocating(false);
      },
      () => {
        setError("Couldn't get your location. Enter it manually below.");
        setLocating(false);
      }
    );
  };

  return (
    <div>
      <div className="relative mb-2">
        <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
        <input
          required
          placeholder="Enter location or landmark"
          value={location}
          onChange={(e) => onLocationChange(e.target.value)}
          className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
        />
      </div>
      <button
        type="button"
        onClick={useCurrentLocation}
        disabled={locating}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline disabled:opacity-50"
      >
        {locating ? <Loader2 size={13} className="animate-spin" /> : <LocateFixed size={13} />}
        {locating ? "Finding your location..." : "Use my current location"}
      </button>
      {error && <p className="text-xs text-urgent mt-1.5">{error}</p>}
    </div>
  );
}