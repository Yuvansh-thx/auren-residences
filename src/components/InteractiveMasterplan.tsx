"use client";

import React, { useState } from "react";
import { Anchor, Compass, Navigation, Plane, Sparkles, Sun, Waves } from "lucide-react";
import type { PropertyRecord } from "@/lib/seed-data";

interface InteractiveMasterplanProps {
  atmosphere: "sunset" | "midnight";
  properties: PropertyRecord[];
  onInspectProperty: (property: PropertyRecord) => void;
  onBookViewing: (property: PropertyRecord) => void;
}

const ESTATE_AMENITIES = [
  {
    id: "marina",
    name: "Private Cove Marina",
    detail: "8 deep-water yacht slips up to 90 ft + tender concierge.",
    x: 64,
    y: 84,
    icon: Anchor,
  },
  {
    id: "helipad",
    name: "Ridge Arrival Helipad",
    detail: "7-minute private flight transfer from Nice Côte d'Azur.",
    x: 34,
    y: 16,
    icon: Plane,
  },
  {
    id: "spa",
    name: "Subterranean Hammam",
    detail: "Carved limestone thermal cavern, cryo suite & salt flotation.",
    x: 50,
    y: 50,
    icon: Waves,
  },
];

export default function InteractiveMasterplan({
  atmosphere,
  properties,
  onInspectProperty,
  onBookViewing,
}: InteractiveMasterplanProps) {
  const isNight = atmosphere === "midnight";
  const [selectedSlug, setSelectedSlug] = useState("villa-07-horizon");
  const [sunAzimuth, setSunAzimuth] = useState(64); // 0 (east sunrise) to 100 (west sunset)
  const [selectedAmenity, setSelectedAmenity] = useState<string | null>(null);

  const selectedVilla =
    properties.find((p) => p.slug === selectedSlug) || properties[0];

  // Calculate dynamic live sun position on map arc
  const sunX = 12 + sunAzimuth * 0.76;
  const sunY = 82 - Math.sin((sunAzimuth / 100) * Math.PI) * 60;

  return (
    <section
      id="masterplan"
      className={`py-20 sm:py-24 border-t transition-colors duration-700 ${
        isNight
          ? "bg-[#12161D] border-white/10 text-[#F2EDE4]"
          : "bg-[#EAE5DB] border-[#1F1D1A]/10 text-[#1F1D1A]"
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-tech text-[10.5px] tracking-[0.26em] uppercase text-[#B89362]">
              02 · Spatial Masterplan
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-light tracking-[0.06em] uppercase mt-2">
              Cap d&apos;Auren Peninsula Topography
            </h2>
          </div>

          {/* Interactive Solar Azimuth Scrubber */}
          <div
            className={`flex flex-wrap items-center gap-4 px-4 py-2.5 rounded-sm border ${
              isNight
                ? "bg-black/35 border-white/15"
                : "bg-white/75 border-black/10"
            }`}
          >
            <div className="flex items-center gap-2">
              <Sun className="h-4 w-4 text-[#B89362]" />
              <span className="font-tech text-[10px] tracking-[0.16em] uppercase">
                Live Sun Vector
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={sunAzimuth}
              onChange={(e) => setSunAzimuth(Number(e.target.value))}
              className="w-36 accent-[#B89362] cursor-pointer"
            />
            <span className="font-tech text-[10.5px] text-[#B89362]">
              {Math.round(70 + sunAzimuth * 2.1)}° Azimuth
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Animated Topographic Peninsula Map */}
          <div
            className={`lg:col-span-8 relative min-h-[470px] rounded-sm overflow-hidden border ${
              isNight
                ? "bg-[#0B0F14] border-white/15"
                : "bg-[#EFEBE2] border-[#1F1D1A]/15"
            }`}
          >
            {/* Dynamic Sunlight Cone Following Sun Azimuth */}
            <div
              className="pointer-events-none absolute inset-0 transition-all duration-300"
              style={{
                background: `radial-gradient(circle at ${sunX}% ${sunY}%, ${
                  isNight
                    ? "rgba(215, 182, 133, 0.16)"
                    : "rgba(255, 224, 165, 0.42)"
                }, transparent 52%)`,
              }}
            />

            {/* Topographic & Animated Bathymetric Vector SVG */}
            <svg
              viewBox="0 0 1000 620"
              className="absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
            >
              {/* Animated Sea Contours */}
              <path
                d="M 0 510 Q 250 470, 480 530 T 1000 470"
                fill="none"
                stroke="#B89362"
                strokeOpacity="0.22"
                strokeWidth="1.2"
                className="animate-beam-path"
              />
              <path
                d="M 0 555 Q 310 510, 560 565 T 1000 520"
                fill="none"
                stroke="#4BAAC0"
                strokeOpacity="0.3"
                strokeWidth="1.5"
                className="animate-beam-path"
              />
              {/* Peninsula Cliff Silhouette */}
              <path
                d="M 70 620 C 95 420, 140 240, 290 125 C 440 20, 740 45, 890 210 C 950 280, 920 460, 810 530 C 710 590, 590 520, 460 560 C 310 605, 190 565, 70 620 Z"
                fill={isNight ? "rgba(28, 33, 42, 0.85)" : "rgba(229, 222, 209, 0.9)"}
                stroke="#B89362"
                strokeOpacity="0.45"
                strokeWidth="1.5"
              />
              {/* Elevation Contour Rings */}
              <path
                d="M 180 510 C 210 360, 270 220, 400 155 C 530 95, 720 130, 810 250 C 860 320, 815 440, 690 480 C 560 520, 340 490, 180 510 Z"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.12"
                strokeDasharray="6 6"
              />
              <path
                d="M 290 410 C 320 310, 390 230, 495 205 C 600 185, 700 225, 735 305 C 760 365, 680 420, 560 435 C 430 450, 330 435, 290 410 Z"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.16"
              />
              {/* Dotted Solar Path Arc */}
              <path
                d="M 120 510 Q 500 80 880 510"
                fill="none"
                stroke="#B89362"
                strokeOpacity="0.35"
                strokeDasharray="4 8"
                strokeWidth="1.5"
              />
            </svg>

            {/* Sun Marker on Arc */}
            <div
              style={{ left: `${sunX}%`, top: `${sunY}%` }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-10 transition-all duration-300"
            >
              <div className="h-5 w-5 rounded-full bg-[#E6B87A] shadow-[0_0_24px_8px_rgba(230,184,122,0.55)]" />
            </div>

            {/* Amenity Pins */}
            {ESTATE_AMENITIES.map((am) => {
              const Icon = am.icon;
              const open = selectedAmenity === am.id;
              return (
                <div
                  key={am.id}
                  style={{ left: `${am.x}%`, top: `${am.y}%` }}
                  className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedAmenity(open ? null : am.id)}
                    className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9.5px] font-tech uppercase tracking-[0.14em] border backdrop-blur-md transition-all cursor-pointer ${
                      isNight
                        ? "bg-black/70 border-white/25 text-white hover:border-[#B89362]"
                        : "bg-white/85 border-black/15 text-[#1F1D1A] hover:border-[#B89362]"
                    }`}
                  >
                    <Icon className="h-3 w-3 text-[#B89362]" />
                    <span className="hidden sm:inline">{am.name}</span>
                  </button>
                  {open && (
                    <div className="mt-1.5 w-52 rounded-sm bg-[#161920]/95 p-2.5 text-white text-[11px] border border-[#B89362]/50 shadow-xl">
                      <p className="font-medium text-[#E5B87D]">{am.name}</p>
                      <p className="mt-0.5 opacity-80">{am.detail}</p>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Clickable Villa Plot Beacons */}
            {properties.map((v) => {
              const active = v.slug === selectedVilla?.slug;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setSelectedSlug(v.slug);
                    setSelectedAmenity(null);
                  }}
                  style={{
                    left: `${v.coordinates.x}%`,
                    top: `${v.coordinates.y}%`,
                  }}
                  className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer focus:outline-none"
                >
                  <span className="relative flex h-6 w-6 items-center justify-center">
                    <span
                      className={`animate-pulse-ring absolute h-full w-full rounded-full ${
                        active ? "bg-[#B89362]" : "bg-[#B89362]/60"
                      }`}
                    />
                    <span
                      className={`relative flex h-4 w-4 items-center justify-center rounded-full border text-[8px] font-tech transition-transform ${
                        active
                          ? "bg-[#B89362] border-white text-white scale-125 shadow-lg"
                          : isNight
                            ? "bg-[#1A2029] border-[#B89362] text-[#E5B87D] group-hover:scale-110"
                            : "bg-white border-[#B89362] text-[#1F1D1A] group-hover:scale-110"
                      }`}
                    >
                      {v.code.replace("VILLA ", "")}
                    </span>
                  </span>
                  <span
                    className={`mt-1 px-2 py-0.5 text-[9px] font-tech tracking-[0.14em] uppercase rounded-sm whitespace-nowrap transition-all ${
                      active
                        ? "bg-[#B89362] text-white"
                        : isNight
                          ? "bg-black/60 text-white/85"
                          : "bg-white/80 text-[#1F1D1A]"
                    }`}
                  >
                    {v.code}
                  </span>
                </button>
              );
            })}

            {/* Compass Rose Bottom Left */}
            <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-2 font-tech text-[10px] tracking-[0.18em] uppercase opacity-70">
              <Compass className="h-4 w-4 text-[#B89362]" />
              <span>Mediterranean Sea · South Exposure</span>
            </div>
          </div>

          {/* Right Selected Plot Dossier Card */}
          {selectedVilla && (
            <div
              className={`lg:col-span-4 flex flex-col justify-between rounded-sm border p-5 sm:p-6 ${
                isNight
                  ? "bg-[#161B23] border-white/15"
                  : "bg-white border-black/10 shadow-md"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-tech text-[10px] tracking-[0.22em] uppercase text-[#B89362]">
                    {selectedVilla.code} · {selectedVilla.zone}
                  </span>
                  <span className="font-tech text-[10px] opacity-65">
                    {selectedVilla.coordinates.lat}, {selectedVilla.coordinates.lng}
                  </span>
                </div>

                <h3 className="font-editorial text-2xl sm:text-3xl mt-2">
                  {selectedVilla.name}
                </h3>

                <div className="relative h-48 w-full overflow-hidden rounded-sm mt-4 border border-current/10">
                  <img
                    src={selectedVilla.heroImage}
                    alt={selectedVilla.name}
                    className="h-full w-full object-cover animate-ken-burns"
                  />
                  <span className="absolute bottom-2.5 right-2.5 bg-black/75 px-2.5 py-1 font-tech text-xs text-white">
                    {selectedVilla.priceFormatted}
                  </span>
                </div>

                <p className="mt-4 text-xs opacity-80 leading-relaxed">
                  {selectedVilla.blueprintSummary}
                </p>

                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-current/10 pt-4 font-tech text-xs">
                  <div>
                    <dt className="text-[9.5px] uppercase opacity-55">
                      Cliff Elevation
                    </dt>
                    <dd className="mt-0.5 font-medium">
                      +{selectedVilla.elevationFt} ft ASL
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[9.5px] uppercase opacity-55">
                      Solar Orientation
                    </dt>
                    <dd className="mt-0.5 font-medium">
                      {selectedVilla.orientation}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[9.5px] uppercase opacity-55">
                      Lot Footprint
                    </dt>
                    <dd className="mt-0.5 font-medium">
                      {selectedVilla.lotAcres} Acres
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[9.5px] uppercase opacity-55">
                      Energy Standard
                    </dt>
                    <dd className="mt-0.5 font-medium truncate">
                      {selectedVilla.energyRating}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => onInspectProperty(selectedVilla)}
                  className="w-full border border-[#B89362] hover:bg-[#B89362]/10 py-2.5 text-[10.5px] font-tech tracking-[0.18em] uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#B89362]" />
                  Explore 3D Cutaway & Rooms
                </button>
                <button
                  type="button"
                  onClick={() => onBookViewing(selectedVilla)}
                  className="w-full bg-[#B89362] hover:bg-[#A07C4E] text-white py-3 text-[10.5px] font-semibold tracking-[0.18em] uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Arrange On-Site Tour
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
