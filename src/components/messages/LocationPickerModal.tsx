"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Layers, LocateFixed, MapPin, Search, X } from "lucide-react";

export interface PickedLocation {
  latitude: number;
  longitude: number;
  suggestedLabel?: string;
}

interface LocationPickerModalProps {
  initialLatitude?: number | null;
  initialLongitude?: number | null;
  onConfirm: (picked: PickedLocation) => void;
  onClose: () => void;
}

const DEFAULT_CENTER: [number, number] = [3.848, 11.5021]; // Yaounde

const PIN_ICON = L.divIcon({
  className: "",
  html: `<div style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;transform:translate(-50%,-100%);">
    <svg width="28" height="34" viewBox="0 0 24 30" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 0C5.373 0 0 5.373 0 12C0 21 12 30 12 30C12 30 24 21 24 12C24 5.373 18.627 0 12 0Z" fill="#0A5C46"/>
      <circle cx="12" cy="12" r="4.5" fill="#FFFFFF"/>
    </svg>
  </div>`,
  iconSize: [0, 0],
  iconAnchor: [0, 0],
});

export default function LocationPickerModal({
  initialLatitude,
  initialLongitude,
  onConfirm,
  onClose,
}: LocationPickerModalProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const streetLayerRef = useRef<L.TileLayer | null>(null);
  const satelliteLayerRef = useRef<L.TileLayer | null>(null);

  const [mapMode, setMapMode] = useState<"street" | "satellite">("street");

  const hasInitial =
    typeof initialLatitude === "number" &&
    typeof initialLongitude === "number" &&
    Number.isFinite(initialLatitude) &&
    Number.isFinite(initialLongitude);

  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    hasInitial ? { lat: initialLatitude, lng: initialLongitude } : null
  );
  const [suggestedLabel, setSuggestedLabel] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const placeMarker = (lat: number, lng: number, zoom?: number) => {
    const map = mapRef.current;
    if (!map) return;

    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    } else {
      markerRef.current = L.marker([lat, lng], { icon: PIN_ICON }).addTo(map);
    }
    if (zoom) {
      map.setView([lat, lng], zoom);
    } else {
      map.panTo([lat, lng]);
    }
    setCoords({ lat, lng });
  };

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=17&addressdetails=1`,
        { headers: { "Accept-Language": "fr" } }
      );
      if (!res.ok) return;
      const data = await res.json();
      const addr = data?.address;
      const parts = [
        addr?.amenity || addr?.road || addr?.suburb || addr?.neighbourhood,
        addr?.city || addr?.town || addr?.village,
      ].filter(Boolean);
      const label = parts.length > 0 ? parts.join(", ") : data?.display_name?.split(",").slice(0, 2).join(",");
      if (label) setSuggestedLabel(String(label).slice(0, 180));
    } catch {
      // Le champ texte reste saisi manuellement si Nominatim est indisponible
    }
  };

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const startCenter: [number, number] = hasInitial
      ? [initialLatitude!, initialLongitude!]
      : DEFAULT_CENTER;
    const startZoom = hasInitial ? 15 : 13;

    const map = L.map(mapContainerRef.current, {
      center: startCenter,
      zoom: startZoom,
      zoomControl: true,
    });

    const streetLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 19,
    });
    const satelliteLayer = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: "&copy; Esri",
        maxZoom: 19,
      }
    );

    streetLayer.addTo(map);
    streetLayerRef.current = streetLayer;
    satelliteLayerRef.current = satelliteLayer;

    if (hasInitial) {
      markerRef.current = L.marker(startCenter, { icon: PIN_ICON }).addTo(map);
    }

    map.on("click", (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      setStatusMsg(null);
      placeMarker(lat, lng);
      void reverseGeocode(lat, lng);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      streetLayerRef.current = null;
      satelliteLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const street = streetLayerRef.current;
    const satellite = satelliteLayerRef.current;
    if (!map || !street || !satellite) return;

    if (mapMode === "satellite") {
      if (map.hasLayer(street)) map.removeLayer(street);
      if (!map.hasLayer(satellite)) satellite.addTo(map);
    } else {
      if (map.hasLayer(satellite)) map.removeLayer(satellite);
      if (!map.hasLayer(street)) street.addTo(map);
    }
  }, [mapMode]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearching(true);
    setStatusMsg(null);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`,
        { headers: { "Accept-Language": "fr" } }
      );
      if (!res.ok) throw new Error();
      const results = (await res.json()) as Array<{ lat: string; lon: string; display_name?: string }>;
      if (!results.length) {
        setStatusMsg("Aucun lieu trouvé pour cette recherche.");
        return;
      }
      const lat = Number.parseFloat(results[0].lat);
      const lng = Number.parseFloat(results[0].lon);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        placeMarker(lat, lng, 16);
        setSuggestedLabel(results[0].display_name?.split(",").slice(0, 2).join(",").trim());
      }
    } catch {
      setStatusMsg("Recherche indisponible pour le moment.");
    } finally {
      setSearching(false);
    }
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setStatusMsg("La géolocalisation n'est pas supportée par ce navigateur.");
      return;
    }
    setLocating(true);
    setStatusMsg(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        placeMarker(latitude, longitude, 16);
        void reverseGeocode(latitude, longitude);
        setLocating(false);
      },
      () => {
        setStatusMsg("Impossible d'obtenir votre position.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 backdrop-blur-sm">
      <div className="flex w-full max-w-xl flex-col overflow-hidden rounded-[20px] border border-[#E5E7E6] dark:border-[#262F2B] bg-[#FFFFFF] dark:bg-[#141917] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E5E7E6] dark:border-[#262F2B] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#0A5C46] dark:text-[#10B981]" />
            <h3 className="font-heading text-base font-semibold text-[#111312] dark:text-[#F1F4F2]">
              Choisir le point de rencontre
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] text-[#5A615E] dark:text-[#A1ABA6] hover:bg-[#F2F3F2] dark:hover:bg-[#1B221F] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-[#E5E7E6] dark:border-[#262F2B] px-4 py-3 space-y-2">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5A615E] dark:text-[#A1ABA6]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un quartier, repère (ex : Melen, Yaoundé)"
                className="h-9 w-full rounded-[10px] border border-[#E5E7E6] dark:border-[#262F2B] bg-[#FAFAFA] dark:bg-[#0B0E0D] pl-8 pr-3 text-xs text-[#111312] dark:text-[#F1F4F2] placeholder:text-[#5A615E] dark:placeholder:text-[#A1ABA6] focus:border-[#0A5C46] dark:focus:border-[#10B981] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="h-9 rounded-[10px] border border-[#E5E7E6] dark:border-[#262F2B] bg-[#FAFAFA] dark:bg-[#0B0E0D] px-3 text-xs font-medium text-[#111312] dark:text-[#F1F4F2] hover:bg-[#F2F3F2] dark:hover:bg-[#1B221F] disabled:opacity-50 cursor-pointer"
            >
              {searching ? "..." : "Chercher"}
            </button>
            <button
              type="button"
              onClick={handleLocateMe}
              disabled={locating}
              title="Ma position actuelle"
              className="inline-flex h-9 items-center gap-1 rounded-[10px] border border-[#E5E7E6] dark:border-[#262F2B] bg-[#FAFAFA] dark:bg-[#0B0E0D] px-2.5 text-xs font-medium text-[#0A5C46] dark:text-[#10B981] hover:bg-[#F2F3F2] dark:hover:bg-[#1B221F] disabled:opacity-50 cursor-pointer"
            >
              <LocateFixed className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{locating ? "..." : "Moi"}</span>
            </button>
          </form>
          <p className="text-[11px] text-[#5A615E] dark:text-[#A1ABA6]">
            Cliquez sur la carte pour placer le repère. Privilégiez un lieu public.
          </p>
          {statusMsg && (
            <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">{statusMsg}</p>
          )}
        </div>

        <div className="relative h-72 sm:h-80 w-full bg-[#F2F3F2] dark:bg-[#1B221F]">
          <div ref={mapContainerRef} className="h-full w-full" />
          <div className="absolute right-3 top-3 z-[400] inline-flex rounded-[10px] border border-[#E5E7E6] dark:border-[#262F2B] bg-[#FFFFFF]/95 dark:bg-[#141917]/95 p-0.5 shadow-md backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setMapMode("street")}
              className={`inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                mapMode === "street"
                  ? "bg-[#0A5C46] text-white dark:bg-[#10B981] dark:text-[#07241B]"
                  : "text-[#5A615E] dark:text-[#A1ABA6] hover:text-[#111312] dark:hover:text-[#F1F4F2]"
              }`}
            >
              Plan
            </button>
            <button
              type="button"
              onClick={() => setMapMode("satellite")}
              className={`inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                mapMode === "satellite"
                  ? "bg-[#0A5C46] text-white dark:bg-[#10B981] dark:text-[#07241B]"
                  : "text-[#5A615E] dark:text-[#A1ABA6] hover:text-[#111312] dark:hover:text-[#F1F4F2]"
              }`}
            >
              <Layers className="h-3 w-3" />
              Satellite
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#E5E7E6] dark:border-[#262F2B] px-5 py-3.5">
          <span className="truncate text-xs text-[#5A615E] dark:text-[#A1ABA6]">
            {coords
              ? suggestedLabel || `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`
              : "Aucun point sélectionné"}
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-[10px] border border-[#E5E7E6] dark:border-[#262F2B] px-3.5 text-xs font-medium text-[#111312] dark:text-[#F1F4F2] hover:bg-[#F2F3F2] dark:hover:bg-[#1B221F] cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="button"
              disabled={!coords}
              onClick={() => {
                if (!coords) return;
                onConfirm({
                  latitude: coords.lat,
                  longitude: coords.lng,
                  suggestedLabel,
                });
              }}
              className="h-9 rounded-[10px] bg-[#0A5C46] hover:bg-[#084B39] dark:bg-[#10B981] dark:hover:bg-[#059669] px-4 text-xs font-semibold text-white dark:text-[#07241B] transition-colors disabled:opacity-40 cursor-pointer"
            >
              Valider ce point
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

