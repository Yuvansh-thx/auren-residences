"use client";

import React, { useEffect, useState } from "react";
import { Pause, Play, ShieldCheck, SunMedium, ThermometerSnowflake } from "lucide-react";

interface MaterialityLabProps {
  atmosphere: "sunset" | "midnight";
}

const MATERIALS = [
  {
    id: "travertine",
    name: "Roman Navona Travertine",
    origin: "Tivoli Quarry · Vein-Cut 4cm",
    swatch: "linear-gradient(135deg, #EAE3D5 0%, #D9CFC0 45%, #E7DFD1 100%)",
    metric: "Thermal Mass: 2,140 J/(m³·K)",
    note: "Hand-honed porous limestone slabs absorb daytime warmth and release passive cooling across the night sea breeze.",
  },
  {
    id: "skyframe",
    name: "Sky-Frame Acoustic Glass",
    origin: "Switzerland · Triple Low-Iron",
    swatch: "linear-gradient(135deg, #DCEBEF 0%, #B8D2DC 50%, #EAF3F6 100%)",
    metric: "Acoustic Rating: Rw 46 dB / NC-18",
    note: "Flush ceiling-to-floor motorized tracks disappear completely into travertine pockets with silent magnetic drives.",
  },
  {
    id: "bronze",
    name: "Aged Marine Bronze",
    origin: "Custom Extrusion · Hand-Patinated",
    swatch: "linear-gradient(135deg, #9C784A 0%, #735531 55%, #B89362 100%)",
    metric: "Salt-Spray Rating: ISO 9227 Grade A",
    note: "Autonomous kinetic louver blades track the coastal sun angle continuously while developing a timeless bronze patina.",
  },
];

export default function MaterialityLab({ atmosphere }: MaterialityLabProps) {
  const isNight = atmosphere === "midnight";
  const [sunAngle, setSunAngle] = useState(38);
  const [autoOrbitSun, setAutoOrbitSun] = useState(true);
  const [selectedMaterial, setSelectedMaterial] = useState(MATERIALS[0]);

  useEffect(() => {
    if (!autoOrbitSun) return;
    const id = setInterval(() => {
      setSunAngle((prev) => (prev >= 85 ? 10 : prev + 0.5));
    }, 60);
    return () => clearInterval(id);
  }, [autoOrbitSun]);

  const louverTiltDeg = Math.round((sunAngle - 15) * 0.85);
  const solarRejectionPct = Math.min(97.4, Math.round(74 + sunAngle * 0.28)).toFixed(1);

  return (
    <section
      id="craft"
      className={`py-20 sm:py-24 transition-colors duration-700 ${
        isNight ? "bg-[#0F1216] text-[#F2EDE4]" : "bg-[#F6F4EF] text-[#1F1D1A]"
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <p className="font-tech text-[10.5px] tracking-[0.26em] uppercase text-[#B89362]">
              03 · Kinetic Craft & Engineering
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-light tracking-[0.06em] uppercase mt-2">
              Living Materials. Responsive Facades.
            </h2>
          </div>
          <p className="text-sm opacity-75 max-w-lg">
            Every residence adapts continuously to light and sea temperature through
            kinetic bronze louvers, thermal limestone mass, and triple acoustic glazing.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Interactive Animated Architectural Louver Simulator */}
          <div
            className={`lg:col-span-7 relative flex flex-col justify-between rounded-sm border p-6 overflow-hidden ${
              isNight
                ? "bg-[#151A22] border-white/15"
                : "bg-white border-black/10 shadow-sm"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 z-10">
              <div>
                <p className="font-tech text-[10px] tracking-[0.2em] uppercase text-[#B89362]">
                  Live Kinetic Facade Section
                </p>
                <h3 className="font-editorial text-2xl mt-0.5">
                  Autonomous Sun-Tracking Bronze Louvers
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setAutoOrbitSun((v) => !v)}
                className="flex items-center gap-1.5 rounded-full border border-[#B89362]/50 px-3 py-1 text-[10px] font-tech uppercase tracking-[0.14em] text-[#B89362] cursor-pointer"
              >
                {autoOrbitSun ? (
                  <Pause className="h-3 w-3" />
                ) : (
                  <Play className="h-3 w-3" />
                )}
                {autoOrbitSun ? "Pause Sun Cycle" : "Animate Sun Cycle"}
              </button>
            </div>

            {/* Interactive SVG Facade Cross-Section */}
            <div className="relative my-6 h-64 w-full rounded-sm overflow-hidden border border-current/10">
              <svg
                viewBox="0 0 700 280"
                className="h-full w-full"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="sunBeam" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#F4C178" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#F4C178" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {/* Sky Backdrop */}
                <rect
                  width="700"
                  height="280"
                  fill={isNight ? "#0E131B" : "#EFE9DD"}
                />

                {/* Animated Diagonal Sunbeams */}
                <polygon
                  points={`0,0 ${180 + sunAngle * 2},0 ${420 + sunAngle * 2.4},280 ${120 + sunAngle},280`}
                  fill="url(#sunBeam)"
                />

                {/* Interior Travertine Floor & Ceiling */}
                <rect x="260" y="30" width="440" height="22" fill="#D4CAB9" />
                <rect x="260" y="226" width="440" height="54" fill="#CFC4B2" />
                {/* Interior warm salon background */}
                <rect
                  x="275"
                  y="52"
                  width="425"
                  height="174"
                  fill={isNight ? "#1D222A" : "#FAF6EE"}
                />
                {/* Minimalist interior table silhouette */}
                <rect x="440" y="196" width="95" height="30" fill="#B89362" opacity="0.5" />
                <rect x="465" y="170" width="45" height="26" fill="#E3D9C8" />

                {/* Vertical Kinetic Bronze Louvers Rotating Live */}
                {[0, 1, 2, 3, 4, 5].map((idx) => {
                  const cy = 72 + idx * 27;
                  return (
                    <g
                      key={idx}
                      transform={`translate(268, ${cy}) rotate(${louverTiltDeg})`}
                    >
                      <rect
                        x="-16"
                        y="-3"
                        width="32"
                        height="6"
                        rx="1.5"
                        fill="#B89362"
                      />
                    </g>
                  );
                })}

                {/* Exterior Sea Line */}
                <line
                  x1="0"
                  y1="226"
                  x2="260"
                  y2="226"
                  stroke="#4BAAC0"
                  strokeWidth="3"
                  strokeOpacity="0.55"
                />
              </svg>

              {/* Floating Live Telemetry Badges */}
              <div className="absolute bottom-3 left-3 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 bg-black/75 px-3 py-1 text-[10px] font-tech text-white backdrop-blur-md">
                  <SunMedium className="h-3 w-3 text-[#E5B87D]" />
                  Blade Pitch: {louverTiltDeg}°
                </span>
                <span className="inline-flex items-center gap-1.5 bg-black/75 px-3 py-1 text-[10px] font-tech text-white backdrop-blur-md">
                  <ThermometerSnowflake className="h-3 w-3 text-[#7FD4E6]" />
                  Solar Gain Rejected: {solarRejectionPct}%
                </span>
              </div>
            </div>

            {/* Interactive Sun Slider */}
            <div className="flex items-center gap-4">
              <span className="font-tech text-[10px] uppercase tracking-[0.16em] opacity-75">
                Solar Elevation
              </span>
              <input
                type="range"
                min={10}
                max={85}
                value={sunAngle}
                onChange={(e) => {
                  setAutoOrbitSun(false);
                  setSunAngle(Number(e.target.value));
                }}
                className="flex-1 accent-[#B89362] cursor-pointer"
              />
              <span className="font-tech text-xs w-14 text-right text-[#B89362]">
                {Math.round(sunAngle)}°
              </span>
            </div>
          </div>

          {/* Right Tactile Architectural Material Swatches */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            {MATERIALS.map((mat) => {
              const active = selectedMaterial.id === mat.id;
              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => setSelectedMaterial(mat)}
                  className={`flex items-start gap-4 rounded-sm border p-5 text-left transition-all duration-300 cursor-pointer ${
                    active
                      ? isNight
                        ? "bg-[#1A2029] border-[#B89362]"
                        : "bg-white border-[#B89362] shadow-md"
                      : isNight
                        ? "bg-[#14181F] border-white/10 hover:border-white/25"
                        : "bg-white/65 border-black/10 hover:border-black/25"
                  }`}
                >
                  <div
                    style={{ background: mat.swatch }}
                    className="h-16 w-16 shrink-0 rounded-sm border border-black/15 shadow-inner"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-editorial text-xl">{mat.name}</h4>
                      {active && (
                        <ShieldCheck className="h-4 w-4 text-[#B89362] shrink-0" />
                      )}
                    </div>
                    <p className="font-tech text-[10px] uppercase tracking-[0.16em] text-[#B89362] mt-0.5">
                      {mat.origin}
                    </p>
                    <p className="mt-2 text-xs opacity-80 leading-relaxed">
                      {mat.note}
                    </p>
                    <p className="mt-2 font-tech text-[10px] opacity-65">
                      {mat.metric}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
