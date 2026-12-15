"use client";

import { useState, useMemo, useRef } from "react";
import { Search, MapPin, Plus } from "lucide-react";
import { CAMEROON_LOCATIONS, CITIES } from "@/lib/cameroon-locations";
import { useUiPreferences } from "@/providers";

interface LocationSelectorProps {
  city: string;
  neighborhood: string;
  onChangeCity: (val: string) => void;
  onChangeNeighborhood: (val: string) => void;
}

export default function LocationSelector({
  city,
  neighborhood,
  onChangeCity,
  onChangeNeighborhood,
}: LocationSelectorProps) {
  const { lang } = useUiPreferences();
  const [citySearch, setCitySearch] = useState("");
  const [neighborhoodSearch, setNeighborhoodSearch] = useState("");
  const [showCityList, setShowCityList] = useState(false);
  const [showNeighborhoodList, setShowNeighborhoodList] = useState(false);
  const [customCityMode, setCustomCityMode] = useState(false);
  const [customNeighborhoodMode, setCustomNeighborhoodMode] = useState(false);

  const cityInputRef = useRef<HTMLInputElement>(null);
  const neighborhoodInputRef = useRef<HTMLInputElement>(null);

  const isKnownCity = Boolean(city && CAMEROON_LOCATIONS[city]);
  const isManualCity = customCityMode || Boolean(city && !isKnownCity);
  const isManualNeighborhood = customNeighborhoodMode || !isKnownCity;

  const filteredCities = useMemo(() => {
    if (!citySearch) return CITIES;
    return CITIES.filter((c) => c.toLowerCase().includes(citySearch.toLowerCase()));
  }, [citySearch]);

  const availableNeighborhoods = useMemo(() => {
    const list = CAMEROON_LOCATIONS[city] || [];
    if (!neighborhoodSearch) return list;
    return list.filter((n) => n.toLowerCase().includes(neighborhoodSearch.toLowerCase()));
  }, [city, neighborhoodSearch]);

  const inputClass =
    "w-full h-10 pl-9 pr-3 rounded-[12px] bg-[#FFFFFF] dark:bg-[#1B221F] border border-[#E5E7E6] dark:border-[#262F2B] text-sm text-[#111312] dark:text-[#F1F4F2] placeholder:text-[#5A615E] dark:placeholder:text-[#A1ABA6] focus:border-[#0A5C46] dark:focus:border-[#10B981] outline-none transition-colors";

  const enterManualCity = () => {
    const typed = citySearch.trim();
    setCustomCityMode(true);
    setCustomNeighborhoodMode(true);
    setShowCityList(false);
    onChangeCity(typed);
    onChangeNeighborhood("");
    setCitySearch("");
    setTimeout(() => cityInputRef.current?.focus(), 0);
  };

  const exitManualCity = () => {
    setCustomCityMode(false);
    setCustomNeighborhoodMode(false);
    onChangeCity("");
    onChangeNeighborhood("");
    setCitySearch("");
    setShowCityList(true);
    setTimeout(() => cityInputRef.current?.focus(), 0);
  };

  const enterManualNeighborhood = () => {
    const typed = neighborhoodSearch.trim();
    setCustomNeighborhoodMode(true);
    setShowNeighborhoodList(false);
    onChangeNeighborhood(typed);
    setNeighborhoodSearch("");
    setTimeout(() => neighborhoodInputRef.current?.focus(), 0);
  };

  const exitManualNeighborhood = () => {
    setCustomNeighborhoodMode(false);
    onChangeNeighborhood("");
    setNeighborhoodSearch("");
    setShowNeighborhoodList(true);
    setTimeout(() => neighborhoodInputRef.current?.focus(), 0);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {/* SÉLECTEUR VILLE */}
      <div className="relative">
        <div className="flex items-center justify-between mb-1">
          <label className="block text-xs font-medium text-[#111312] dark:text-[#F1F4F2]">
            {lang === "fr" ? "Ville" : "City"}
          </label>
          {isManualCity && (
            <button
              type="button"
              onClick={exitManualCity}
              className="text-[11px] font-medium text-[#0A5C46] dark:text-[#10B981] hover:underline cursor-pointer"
            >
              {lang === "fr" ? "Choisir dans la liste" : "Choose from list"}
            </button>
          )}
        </div>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5A615E] dark:text-[#A1ABA6] pointer-events-none" />
          <input
            ref={cityInputRef}
            type="text"
            value={isManualCity ? city : showCityList ? citySearch : city}
            onChange={(e) => {
              if (isManualCity) {
                onChangeCity(e.target.value);
              } else {
                setCitySearch(e.target.value);
                setShowCityList(true);
              }
            }}
            onFocus={() => {
              if (!isManualCity) {
                setCitySearch("");
                setShowCityList(true);
              }
            }}
            onBlur={() => setTimeout(() => setShowCityList(false), 200)}
            placeholder={
              isManualCity
                ? lang === "fr"
                  ? "Saisir votre ville..."
                  : "Enter your city..."
                : lang === "fr"
                  ? "Rechercher une ville..."
                  : "Search a city..."
            }
            className={inputClass}
          />
        </div>
        {showCityList && !isManualCity && (
          <ul className="absolute z-50 w-full mt-1 max-h-52 overflow-y-auto bg-[#FFFFFF] dark:bg-[#141917] border border-[#E5E7E6] dark:border-[#262F2B] rounded-[12px] shadow-lg">
            {filteredCities.map((c) => (
              <li
                key={c}
                onMouseDown={(e) => {
                  e.preventDefault();
                  setCustomCityMode(false);
                  setCustomNeighborhoodMode(false);
                  onChangeCity(c);
                  onChangeNeighborhood("");
                  setCitySearch("");
                  setShowCityList(false);
                }}
                className="px-3.5 py-2 text-sm text-[#111312] dark:text-[#F1F4F2] hover:bg-[#F2F3F2] dark:hover:bg-[#1B221F] cursor-pointer"
              >
                {c}
              </li>
            ))}
            {filteredCities.length === 0 && (
              <li className="px-3.5 py-2 text-sm text-[#5A615E] dark:text-[#A1ABA6]">
                {lang === "fr" ? "Aucune ville trouvée" : "No city found"}
              </li>
            )}
            <li
              onMouseDown={(e) => {
                e.preventDefault();
                enterManualCity();
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#0A5C46] dark:text-[#10B981] border-t border-[#E5E7E6] dark:border-[#262F2B] hover:bg-[#F2F3F2] dark:hover:bg-[#1B221F] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>
                {citySearch.trim()
                  ? lang === "fr"
                    ? `Autre : « ${citySearch.trim()} »`
                    : `Other: "${citySearch.trim()}"`
                  : lang === "fr"
                    ? "Autre (saisir manuellement)"
                    : "Other (enter manually)"}
              </span>
            </li>
          </ul>
        )}
      </div>

      {/* SÉLECTEUR QUARTIER */}
      <div className="relative">
        <div className="flex items-center justify-between mb-1">
          <label className="block text-xs font-medium text-[#111312] dark:text-[#F1F4F2]">
            {lang === "fr" ? "Quartier" : "Neighborhood"}
          </label>
          {isManualNeighborhood && isKnownCity && (
            <button
              type="button"
              onClick={exitManualNeighborhood}
              className="text-[11px] font-medium text-[#0A5C46] dark:text-[#10B981] hover:underline cursor-pointer"
            >
              {lang === "fr" ? "Choisir dans la liste" : "Choose from list"}
            </button>
          )}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5A615E] dark:text-[#A1ABA6] pointer-events-none" />
          <input
            ref={neighborhoodInputRef}
            type="text"
            disabled={!city}
            value={isManualNeighborhood ? neighborhood : showNeighborhoodList ? neighborhoodSearch : neighborhood}
            onChange={(e) => {
              if (isManualNeighborhood) {
                onChangeNeighborhood(e.target.value);
              } else {
                setNeighborhoodSearch(e.target.value);
                setShowNeighborhoodList(true);
              }
            }}
            onFocus={() => {
              if (!isManualNeighborhood) {
                setNeighborhoodSearch("");
                setShowNeighborhoodList(true);
              }
            }}
            onBlur={() => setTimeout(() => setShowNeighborhoodList(false), 200)}
            placeholder={
              !city
                ? lang === "fr"
                  ? "Choisissez d'abord une ville"
                  : "Select a city first"
                : isManualNeighborhood
                  ? lang === "fr"
                    ? "Saisir votre quartier..."
                    : "Enter your neighborhood..."
                  : lang === "fr"
                    ? "Rechercher un quartier..."
                    : "Search neighborhood..."
            }
            className={`${inputClass} disabled:opacity-60 disabled:cursor-not-allowed`}
          />
        </div>
        {showNeighborhoodList && city && !isManualNeighborhood && (
          <ul className="absolute z-50 w-full mt-1 max-h-52 overflow-y-auto bg-[#FFFFFF] dark:bg-[#141917] border border-[#E5E7E6] dark:border-[#262F2B] rounded-[12px] shadow-lg">
            {availableNeighborhoods.map((n) => (
              <li
                key={n}
                onMouseDown={(e) => {
                  e.preventDefault();
                  setCustomNeighborhoodMode(false);
                  onChangeNeighborhood(n);
                  setNeighborhoodSearch("");
                  setShowNeighborhoodList(false);
                }}
                className="px-3.5 py-2 text-sm text-[#111312] dark:text-[#F1F4F2] hover:bg-[#F2F3F2] dark:hover:bg-[#1B221F] cursor-pointer"
              >
                {n}
              </li>
            ))}
            {availableNeighborhoods.length === 0 && (
              <li className="px-3.5 py-2 text-sm text-[#5A615E] dark:text-[#A1ABA6]">
                {lang === "fr" ? "Aucun quartier trouvé" : "No neighborhood found"}
              </li>
            )}
            <li
              onMouseDown={(e) => {
                e.preventDefault();
                enterManualNeighborhood();
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#0A5C46] dark:text-[#10B981] border-t border-[#E5E7E6] dark:border-[#262F2B] hover:bg-[#F2F3F2] dark:hover:bg-[#1B221F] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>
                {neighborhoodSearch.trim()
                  ? lang === "fr"
                    ? `Autre : « ${neighborhoodSearch.trim()} »`
                    : `Other: "${neighborhoodSearch.trim()}"`
                  : lang === "fr"
                    ? "Autre (saisir manuellement)"
                    : "Other (enter manually)"}
              </span>
            </li>
          </ul>
        )}
      </div>
    </div>
  );
}
