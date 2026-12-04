"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  Layers,
  Pause,
  Play,
  Sparkles,
  Sun,
  Moon,
  ArrowUpRight,
} from "lucide-react";
import type { FloorplanRoom, PropertyRecord } from "@/lib/seed-data";
import VillaThreeStage from "./VillaThreeStage";
import ContinuousMotionCanvas from "./ContinuousMotionCanvas";

interface HeroOdysseyStageProps {
  properties: PropertyRecord[];
  atmosphere: "sunset" | "midnight";
  onChangeAtmosphere: (mode: "sunset" | "midnight") => void;
  onInspectProperty: (property: PropertyRecord) => void;
  onBookViewing: (property: PropertyRecord) => void;
}

const CHAPTERS = [
  {
    id: 0,
    eyebrow: "01 · ARCHITECTURAL GENESIS",
    headline: "ONE LINE. AN ENTIRE HOME.",
    subcopy: "Isometric travertine geometry floating over live blueprint drafts",
  },
  {
    id: 1,
    eyebrow: "02 · INDOOR–OUTDOOR CONTINUUM",
    headline: "SPACE FOLLOWS THE JOURNEY.",
    subcopy: "Motorized 18-ft pocket glass dissolving salon into coastal horizon",
  },
  {
    id: 2,
    eyebrow: "03 · HORIZON & LIGHT",
    headline: "THE VIEW WAS DESIGNED FIRST.",
    subcopy: "Continuous circadian illumination from golden sunset to midnight",
  },
  {
    id: 3,
    eyebrow: "04 · CUTAWAY DOSSIER",
    headline: "YOUR ODYSSEY ENDS AT THE HORIZON.",
    subcopy: "Interactive 3D exploded architectural floorplan & spatial telemetry",
  },
];

const INTERIOR_HOTSPOTS = [
  {
    id: "travertine",
    label: "Honed Navona Travertine",
    detail: "Book-matched 4cm Italian stone slabs acoustically backed for gallery resonance.",
    x: 19,
    y: 44,
  },
  {
    id: "luminaire",
    label: "Bronze Ribbon Chandelier",
    detail: "Custom hand-formed brushed bronze luminaire suspended 21 ft above the main salon.",
    x: 50,
    y: 26,
  },
  {
    id: "skyframe",
    label: "Motorized Pocket Sky-Frame",
    detail: "48-ft recessed motorized acoustic glass walls retracting silently into stone pockets.",
    x: 49,
    y: 62,
  },
  {
    id: "hearth",
    label: "Linear Vapor & Flame Hearth",
    detail: "Recessed 9-foot architectural linear hearth calibrated to coastal breeze sensors.",
    x: 88,
    y: 72,
  },
];

const HERO_THUMBNAILS = [
  {
    title: "Courtyard Atrium",
    caption: "Villa 02 · Olive Mirror Basin",
    image: "/images/villa-courtyard.jpg",
    slug: "villa-02-courtyard",
  },
  {
    title: "Double-Height Salon",
    caption: "Villa 07 · Horizon Glass",
    image: "/images/interior-living-ocean.jpg",
    slug: "villa-07-horizon",
  },
  {
    title: "Cliff Cantilever",
    caption: "Villa 01 · Peninsula Edge",
    image: "/images/villa-cantilever.jpg",
    slug: "villa-01-solstice",
  },
  {
    title: "Nocturne Pool Deck",
    caption: "Villa 03 · Amber Light Path",
    image: "/images/pool-midnight.jpg",
    slug: "villa-03-vesper",
  },
];

export default function HeroOdysseyStage({
  properties,
  atmosphere,
  onChangeAtmosphere,
  onInspectProperty,
  onBookViewing,
}: HeroOdysseyStageProps) {
  const [chapter, setChapter] = useState(0);
  const [autoAdvance, setAutoAdvance] = useState(false);

  // Chapter 0 controls
  const [wireframeMode, setWireframeMode] = useState(false);
  const [heroViewMode, setHeroViewMode] = useState<"3d" | "maquette">("maquette");
  const [cutawaySlider, setCutawaySlider] = useState(0.18);

  // Chapter 1 controls (Pocket Glass Doors Reveal)
  const [doorOpenPct, setDoorOpenPct] = useState(82);
  const [activeHotspot, setActiveHotspot] = useState<string | null>("luminaire");

  // Chapter 2 controls (Sunset/Midnight & Solar Scrubber)
  const [solarTime, setSolarTime] = useState(atmosphere === "midnight" ? 88 : 25);

  // Chapter 3 controls (Villa Cutaway Inspector)
  const [selectedVillaIdx, setSelectedVillaIdx] = useState(0);
  const [focusLevel, setFocusLevel] = useState<
    "all" | "Ground Level" | "Upper Level" | "Pavilion"
  >("all");
  const [activeRoom, setActiveRoom] = useState<FloorplanRoom | null>(null);

  const activeVilla =
    properties[selectedVillaIdx] ||
    properties.find((p) => p.slug === "villa-07-horizon") ||
    properties[0];

  useEffect(() => {
    setSolarTime(atmosphere === "midnight" ? 90 : 22);
  }, [atmosphere]);

  useEffect(() => {
    if (!autoAdvance) return;
    const timer = setInterval(() => {
      setChapter((prev) => (prev + 1) % CHAPTERS.length);
    }, 7500);
    return () => clearInterval(timer);
  }, [autoAdvance]);

  const isNight = atmosphere === "midnight";
  const currentChapter = CHAPTERS[chapter];

  const handleSolarScrub = (val: number) => {
    setSolarTime(val);
    if (val >= 55 && atmosphere !== "midnight") {
      onChangeAtmosphere("midnight");
    } else if (val < 55 && atmosphere !== "sunset") {
      onChangeAtmosphere("sunset");
    }
  };

  return (
    <section
      id="hero-stage"
      className={`relative min-h-[100svh] w-full pt-18 overflow-hidden transition-colors duration-700 ${
        isNight ? "bg-[#0E1116] text-[#F2EDE4]" : "bg-[#EAE6DC] text-[#1F1D1A]"
      }`}
    >
      {/* Continuous Blueprint Grid Background */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          isNight ? "animate-grid-drift-dark opacity-70" : "animate-grid-drift opacity-90"
        }`}
      />

      {/* Continuous Atmospheric Particle & Sunbeam Canvas */}
      <ContinuousMotionCanvas atmosphere={atmosphere} density={50} />

      {/* Top Centered Chapter Editorial Headline (Direct Homage to Reference Video) */}
      <div className="relative z-20 mx-auto max-w-5xl px-4 pt-6 sm:pt-8 text-center">
        <div className="mb-2 flex items-center justify-center gap-3">
          <span className="font-tech text-[10px] tracking-[0.26em] uppercase text-[#B89362]">
            {currentChapter.eyebrow}
          </span>
          <button
            type="button"
            onClick={() => setAutoAdvance((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[9.5px] font-tech tracking-[0.14em] uppercase border transition-colors ${
              autoAdvance
                ? "bg-[#B89362] text-white border-[#B89362]"
                : isNight
                  ? "border-white/20 text-white/70 hover:text-white"
                  : "border-black/15 text-[#5C574F] hover:text-black"
            }`}
          >
            {autoAdvance ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
            {autoAdvance ? "Auto-Tour On" : "Auto-Tour"}
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentChapter.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.55 }}
          >
            <h1 className="font-editorial text-3xl sm:text-5xl lg:text-[54px] font-light tracking-[0.08em] uppercase leading-tight">
              {currentChapter.headline}
            </h1>
            <p
              className={`mt-1.5 text-xs sm:text-sm tracking-[0.06em] ${
                isNight ? "text-[#C5BFB4]" : "text-[#5C574F]"
              }`}
            >
              {currentChapter.subcopy}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Left / Right Hero Stage Chevrons */}
      <button
        type="button"
        aria-label="Previous architectural chapter"
        onClick={() =>
          setChapter((prev) => (prev - 1 + CHAPTERS.length) % CHAPTERS.length)
        }
        className={`absolute left-3 sm:left-7 top-1/2 z-30 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full backdrop-blur-md border transition-all duration-300 hover:scale-105 cursor-pointer ${
          isNight
            ? "bg-black/40 border-white/15 text-white hover:border-[#B89362]"
            : "bg-white/65 border-black/10 text-[#1F1D1A] hover:border-[#B89362]"
        }`}
      >
        <ChevronLeft className="h-5 w-5 stroke-[1.5]" />
      </button>

      <button
        type="button"
        aria-label="Next architectural chapter"
        onClick={() => setChapter((prev) => (prev + 1) % CHAPTERS.length)}
        className={`absolute right-3 sm:right-7 top-1/2 z-30 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full backdrop-blur-md border transition-all duration-300 hover:scale-105 cursor-pointer ${
          isNight
            ? "bg-black/40 border-white/15 text-white hover:border-[#B89362]"
            : "bg-white/65 border-black/10 text-[#1F1D1A] hover:border-[#B89362]"
        }`}
      >
        <ChevronRight className="h-5 w-5 stroke-[1.5]" />
      </button>

      {/* Main Dynamic Stage Area */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-10 pt-3 pb-10">
        <AnimatePresence mode="wait">
          {/* CHAPTER 0: ONE LINE. AN ENTIRE HOME. */}
          {chapter === 0 && (
            <motion.div
              key="chapter-0"
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.985 }}
              transition={{ duration: 0.55 }}
              className="flex flex-col gap-5"
            >
              <div className="relative h-[430px] sm:h-[510px] w-full rounded-sm overflow-hidden">
                {/* CAD Crosshairs & Rotating Architectural Compass */}
                <div className="pointer-events-none absolute inset-4 border border-[#B89362]/20 z-10">
                  <span className="absolute -top-2 left-4 bg-transparent px-1 font-tech text-[9px] tracking-[0.2em] text-[#B89362]">
                    ELEVATION +142 FT · CAP D&apos;AUREN
                  </span>
                  <span className="absolute -bottom-2 right-4 bg-transparent px-1 font-tech text-[9px] tracking-[0.2em] text-[#B89362]">
                    AXIS 242° SW · CONTINUOUS MOTION RENDER
                  </span>
                </div>

                {heroViewMode === "3d" ? (
                  <VillaThreeStage
                    atmosphere={atmosphere}
                    cutawayAmount={cutawaySlider}
                    wireframeMode={wireframeMode}
                    rooms={activeVilla?.floorplanRooms || []}
                    activeRoomId={activeRoom?.id || null}
                    onSelectRoom={(rm) => setActiveRoom(rm)}
                  />
                ) : (
                  <div className="relative h-full w-full overflow-hidden">
                    <img
                      src="/images/hero-blueprint-villa.jpg"
                      alt="Auren Architectural Studio Maquette"
                      className={`h-full w-full object-cover animate-ken-burns transition-all duration-700 ${
                        isNight ? "brightness-[0.78] contrast-[1.08] saturate-[0.92]" : ""
                      }`}
                    />
                    <div
                      className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
                        isNight
                          ? "bg-gradient-to-t from-[#0E1116]/75 via-[#0E1116]/20 to-[#0E1116]/45"
                          : "bg-gradient-to-t from-black/25 via-transparent to-transparent"
                      }`}
                    />
                  </div>
                )}

                {/* Interactive Stage Mode Controls */}
                <div
                  className={`absolute top-6 left-6 z-20 flex flex-wrap items-center gap-2 rounded-sm p-1.5 backdrop-blur-md border ${
                    isNight
                      ? "bg-black/55 border-white/15"
                      : "bg-white/75 border-black/10"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setHeroViewMode("maquette")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-tech tracking-[0.15em] uppercase transition-all cursor-pointer ${
                      heroViewMode === "maquette"
                        ? "bg-[#B89362] text-white"
                        : "opacity-75 hover:opacity-100"
                    }`}
                  >
                    <Eye className="h-3 w-3" />
                    Studio Maquette
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroViewMode("3d")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-tech tracking-[0.15em] uppercase transition-all cursor-pointer ${
                      heroViewMode === "3d"
                        ? "bg-[#B89362] text-white"
                        : "opacity-75 hover:opacity-100"
                    }`}
                  >
                    <Compass className="h-3 w-3" />
                    Live 3D Orbit
                  </button>
                  {heroViewMode === "3d" && (
                    <>
                      <button
                        type="button"
                        onClick={() => setWireframeMode((w) => !w)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-tech tracking-[0.15em] uppercase border transition-all ${
                          wireframeMode
                            ? "border-[#B89362] bg-[#B89362]/20 text-[#B89362]"
                            : "border-transparent opacity-75 hover:opacity-100"
                        }`}
                      >
                        <Layers className="h-3 w-3" />
                        One-Line CAD
                      </button>
                      <div className="hidden sm:flex items-center gap-2 px-2">
                        <span className="font-tech text-[9.5px] uppercase tracking-[0.14em] opacity-75">
                          Cutaway
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.02}
                          value={cutawaySlider}
                          onChange={(e) => setCutawaySlider(Number(e.target.value))}
                          className="w-20 accent-[#B89362] cursor-pointer"
                        />
                      </div>
                    </>
                  )}
                </div>

                {/* Selected Room Floating Card */}
                {activeRoom && heroViewMode === "3d" && (
                  <div
                    className={`absolute bottom-5 right-6 z-20 max-w-xs rounded-sm p-3.5 backdrop-blur-lg border shadow-xl ${
                      isNight
                        ? "bg-[#11151B]/90 border-[#B89362]/40 text-[#F2EDE4]"
                        : "bg-white/90 border-[#B89362]/40 text-[#1F1D1A]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-tech text-[9.5px] tracking-[0.18em] uppercase text-[#B89362]">
                          {activeRoom.level} · {activeRoom.dimensions}
                        </p>
                        <h4 className="font-editorial text-lg font-medium mt-0.5">
                          {activeRoom.name}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveRoom(null)}
                        className="text-xs opacity-60 hover:opacity-100"
                      >
                        ✕
                      </button>
                    </div>
                    <p className="mt-1 text-xs opacity-80 leading-relaxed">
                      {activeRoom.description}
                    </p>
                  </div>
                )}
              </div>

              {/* Bottom 4 Architectural Thumbnails (Direct Match to Reference Frame 00:00) */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                {HERO_THUMBNAILS.map((thumb) => {
                  const matched =
                    properties.find((p) => p.slug === thumb.slug) || activeVilla;
                  return (
                    <button
                      key={thumb.slug}
                      type="button"
                      onClick={() => matched && onInspectProperty(matched)}
                      className={`group relative overflow-hidden rounded-sm border text-left transition-all duration-500 hover:-translate-y-1 cursor-pointer ${
                        isNight
                          ? "border-white/15 bg-[#151920]"
                          : "border-black/10 bg-white"
                      }`}
                    >
                      <div className="relative h-28 sm:h-34 w-full overflow-hidden">
                        <img
                          src={thumb.image}
                          alt={thumb.title}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 animate-ken-burns"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                        <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between text-white">
                          <div>
                            <p className="font-tech text-[9px] tracking-[0.18em] uppercase text-[#E2C294]">
                              {thumb.caption}
                            </p>
                            <p className="font-editorial text-base tracking-wide">
                              {thumb.title}
                            </p>
                          </div>
                          <ArrowUpRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity text-[#E2C294]" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* CHAPTER 1: SPACE FOLLOWS THE JOURNEY (Motorized Glass Door Reveal + Hotspots) */}
          {chapter === 1 && (
            <motion.div
              key="chapter-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="relative h-[500px] sm:h-[580px] w-full overflow-hidden rounded-sm border border-[#B89362]/25 shadow-2xl"
            >
              <img
                src="/images/interior-living-ocean.jpg"
                alt="Double-height travertine salon opening onto infinity pool"
                className="h-full w-full object-cover animate-ken-burns"
              />

              {/* Animated Motorized Sky-Frame Pocket Glass Doors Overlay */}
              <div
                className="pointer-events-none absolute inset-y-0 left-0 bg-[#1B1916]/35 backdrop-blur-[2px] border-r-2 border-[#B89362]/70 transition-all duration-500"
                style={{ width: `${(100 - doorOpenPct) * 0.48}%` }}
              />
              <div
                className="pointer-events-none absolute inset-y-0 right-0 bg-[#1B1916]/35 backdrop-blur-[2px] border-l-2 border-[#B89362]/70 transition-all duration-500"
                style={{ width: `${(100 - doorOpenPct) * 0.48}%` }}
              />

              {/* Interactive Architectural Material Hotspots */}
              {INTERIOR_HOTSPOTS.map((spot) => {
                const isSelected = activeHotspot === spot.id;
                return (
                  <div
                    key={spot.id}
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setActiveHotspot(isSelected ? null : spot.id)
                      }
                      className="relative flex h-6 w-6 items-center justify-center cursor-pointer"
                    >
                      <span className="animate-pulse-ring absolute h-full w-full rounded-full bg-[#E5B87D]" />
                      <span
                        className={`relative h-3 w-3 rounded-full border-2 border-white transition-transform ${
                          isSelected ? "bg-[#E5B87D] scale-125" : "bg-[#B89362]"
                        }`}
                      />
                    </button>

                    {isSelected && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-2 w-60 rounded-sm bg-[#15181E]/90 p-3 text-white backdrop-blur-md border border-[#B89362]/45 shadow-xl"
                      >
                        <p className="font-tech text-[9.5px] uppercase tracking-[0.18em] text-[#E5B87D]">
                          Architectural Detail
                        </p>
                        <h4 className="font-editorial text-base mt-0.5">
                          {spot.label}
                        </h4>
                        <p className="mt-1 text-[11.5px] leading-relaxed text-white/80">
                          {spot.detail}
                        </p>
                      </motion.div>
                    )}
                  </div>
                );
              })}

              {/* Bottom Glass Aperture Control Bar */}
              <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-4 rounded-full bg-black/65 px-5 py-2.5 text-white backdrop-blur-md border border-white/15">
                <span className="font-tech text-[10px] tracking-[0.18em] uppercase text-[#E5B87D] whitespace-nowrap">
                  Pocket Glazing Aperture
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={doorOpenPct}
                  onChange={(e) => setDoorOpenPct(Number(e.target.value))}
                  className="w-32 sm:w-44 accent-[#B89362] cursor-pointer"
                />
                <span className="font-tech text-xs w-10 text-right">
                  {doorOpenPct}%
                </span>
              </div>
            </motion.div>
          )}

          {/* CHAPTER 2: THE VIEW WAS DESIGNED FIRST (Sunset / Midnight + Glowing Path Animation) */}
          {chapter === 2 && (
            <motion.div
              key="chapter-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="relative h-[500px] sm:h-[580px] w-full overflow-hidden rounded-sm border border-[#B89362]/25 shadow-2xl"
            >
              {/* Layered Sunset + Midnight Photos Crossfading Smoothly */}
              <img
                src="/images/pool-sunset.jpg"
                alt="Sunset Infinity Pool Horizon"
                className="absolute inset-0 h-full w-full object-cover animate-ken-burns"
              />
              <img
                src="/images/pool-midnight.jpg"
                alt="Midnight Illuminated Pool Terrace"
                style={{ opacity: Math.max(0, Math.min(1, (solarTime - 20) / 70)) }}
                className="absolute inset-0 h-full w-full object-cover animate-ken-burns transition-opacity duration-500"
              />

              {/* Continuous Glowing Curved Architectural Light Ribbon (Exact Homage to 00:05 - 00:06!) */}
              <svg
                viewBox="0 0 1200 600"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full z-10"
              >
                <defs>
                  <filter id="amberGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <path
                  d="M 1120 340 C 890 365, 720 430, 620 580"
                  fill="none"
                  stroke="rgba(255, 200, 120, 0.28)"
                  strokeWidth="3"
                />
                <path
                  d="M 1120 340 C 890 365, 720 430, 620 580"
                  fill="none"
                  stroke="#FFD188"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  filter="url(#amberGlow)"
                  className="animate-beam-path"
                />
              </svg>

              {/* Water Shimmer Overlay */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

              {/* Exact SUNSET / MIDNIGHT Pill Buttons + Live Solar Time Slider */}
              <div className="absolute bottom-7 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-3.5">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onChangeAtmosphere("sunset");
                      setSolarTime(22);
                    }}
                    className={`flex items-center gap-2 px-6 py-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase transition-all cursor-pointer ${
                      !isNight
                        ? "bg-[#B89362] text-white shadow-lg shadow-[#B89362]/40"
                        : "bg-black/45 text-white/80 border border-white/25 backdrop-blur-md hover:border-[#B89362]"
                    }`}
                  >
                    <Sun className="h-3.5 w-3.5" />
                    Sunset
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeAtmosphere("midnight");
                      setSolarTime(92);
                    }}
                    className={`flex items-center gap-2 px-6 py-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase transition-all cursor-pointer ${
                      isNight
                        ? "bg-[#192330] text-[#E6C08A] border border-[#B89362] shadow-lg"
                        : "bg-black/35 text-white/90 border border-white/35 backdrop-blur-md hover:bg-black/55"
                    }`}
                  >
                    <Moon className="h-3.5 w-3.5" />
                    Midnight
                  </button>
                </div>

                <div className="flex items-center gap-3 rounded-full bg-black/55 px-4 py-1.5 text-white backdrop-blur-md border border-white/15">
                  <span className="font-tech text-[9.5px] tracking-[0.16em] uppercase text-[#E5B87D]">
                    Circadian Scrub
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={solarTime}
                    onChange={(e) => handleSolarScrub(Number(e.target.value))}
                    className="w-36 accent-[#B89362] cursor-pointer"
                  />
                  <span className="font-tech text-[10px] w-12 text-right">
                    {solarTime < 45 ? "18:40" : solarTime < 70 ? "20:05" : "23:15"}
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          {/* CHAPTER 3: VILLA 07 CUTAWAY STAGE ("YOUR ODYSSEY ENDS AT THE HORIZON.") */}
          {chapter === 3 && activeVilla && (
            <motion.div
              key="chapter-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55 }}
              className="relative min-h-[540px] w-full rounded-sm border border-[#B89362]/25 p-4 sm:p-6 overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* Left Technical Spec Column (Exact Homage to Frame 00:08 - 00:09) */}
                <div className="lg:col-span-3 z-20 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#B89362]/30 pb-2">
                    <span className="font-editorial text-2xl tracking-[0.14em]">
                      {activeVilla.code}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedVillaIdx(
                            (i) => (i - 1 + properties.length) % properties.length,
                          )
                        }
                        className="p-1 border border-current/20 hover:border-[#B89362]"
                        title="Previous Residence"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedVillaIdx((i) => (i + 1) % properties.length)
                        }
                        className="p-1 border border-current/20 hover:border-[#B89362]"
                        title="Next Residence"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <dl className="space-y-2 font-tech text-[11px] tracking-[0.12em]">
                    {[
                      ["LIVING AREA", `${activeVilla.livingAreaSqFt.toLocaleString()} SQ FT`],
                      ["LOT SIZE", `${activeVilla.lotAcres} ACRES`],
                      ["BEDROOMS", String(activeVilla.bedrooms)],
                      ["BATHROOMS", String(activeVilla.bathrooms)],
                      ["TERRACES", `${activeVilla.terraceSqFt.toLocaleString()} SQ FT`],
                      ["INFINITY POOL", `${activeVilla.poolLengthFt} FT`],
                      ["ORIENTATION", activeVilla.orientation.toUpperCase()],
                      ["ELEVATION", `${activeVilla.elevationFt} FT ASL`],
                      ["ASKING PRICE", activeVilla.priceFormatted],
                    ].map(([k, v]) => (
                      <div
                        key={k}
                        className="flex justify-between border-b border-current/10 pb-1"
                      >
                        <dt className="opacity-65">{k}</dt>
                        <dd className="font-medium text-right">{v}</dd>
                      </div>
                    ))}
                  </dl>

                  {/* Level Filter Buttons */}
                  <div className="pt-1">
                    <p className="font-tech text-[9.5px] uppercase tracking-[0.18em] text-[#B89362] mb-2">
                      Exploded Level Inspection
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(["all", "Ground Level", "Upper Level"] as const).map(
                        (lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => setFocusLevel(lvl)}
                            className={`px-2 py-1.5 text-[10px] font-tech uppercase tracking-[0.12em] border transition-colors ${
                              focusLevel === lvl
                                ? "bg-[#B89362] text-white border-[#B89362]"
                                : "border-current/15 opacity-75 hover:opacity-100"
                            }`}
                          >
                            {lvl === "all" ? "Full Cutaway" : lvl}
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                </div>

                {/* Center Interactive 3D Isometric Exploded Cutaway */}
                <div className="lg:col-span-6 h-[380px] sm:h-[460px] relative">
                  <VillaThreeStage
                    atmosphere={atmosphere}
                    cutawayAmount={0.88}
                    focusLevel={focusLevel}
                    rooms={activeVilla.floorplanRooms}
                    activeRoomId={activeRoom?.id || null}
                    onSelectRoom={(rm) => setActiveRoom(rm)}
                    villaScaleSeed={selectedVillaIdx}
                  />
                </div>

                {/* Right Editorial Quote & Room Chips (Matches Frame 00:08 - 00:09) */}
                <div className="lg:col-span-3 z-20 flex flex-col justify-between gap-5">
                  <div className="lg:text-right">
                    <p className="font-tech text-xs tracking-[0.22em] text-[#B89362] uppercase">
                      {activeVilla.code} · {activeVilla.status}
                    </p>
                    <h3 className="font-editorial text-2xl sm:text-3xl font-light tracking-[0.06em] mt-2 leading-snug">
                      {activeVilla.tagline}
                    </h3>
                    <p className="mt-2 text-xs opacity-75 leading-relaxed">
                      {activeVilla.blueprintSummary}
                    </p>
                  </div>

                  {/* Clickable 3D Room Chips */}
                  <div className="space-y-2">
                    <p className="font-tech text-[9.5px] uppercase tracking-[0.18em] text-[#B89362]">
                      Highlight Interior Volume
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {activeVilla.floorplanRooms.map((rm) => (
                        <button
                          key={rm.id}
                          type="button"
                          onClick={() =>
                            setActiveRoom(activeRoom?.id === rm.id ? null : rm)
                          }
                          className={`px-2.5 py-1 text-[10px] font-tech tracking-[0.1em] border transition-all cursor-pointer ${
                            activeRoom?.id === rm.id
                              ? "bg-[#B89362] text-white border-[#B89362]"
                              : "border-current/15 hover:border-[#B89362]"
                          }`}
                        >
                          {rm.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => onBookViewing(activeVilla)}
                      className="w-full bg-[#B89362] hover:bg-[#A07C4E] text-white py-3 px-4 text-[11px] font-semibold tracking-[0.2em] uppercase transition-all shadow-md cursor-pointer"
                    >
                      Book a Private Viewing
                    </button>
                    <button
                      type="button"
                      onClick={() => onInspectProperty(activeVilla)}
                      className="w-full border border-[#B89362]/50 hover:bg-[#B89362]/10 py-2.5 px-4 text-[10.5px] font-tech tracking-[0.18em] uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#B89362]" />
                      Open Full Villa Dossier
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Pagination Dots & Chapter Pills (Matches Video Bottom Dots) */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
          <div className="flex items-center gap-2.5">
            {CHAPTERS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-label={`Go to ${c.headline}`}
                onClick={() => setChapter(c.id)}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  chapter === c.id
                    ? "h-2.5 w-8 bg-[#B89362]"
                    : isNight
                      ? "h-2.5 w-2.5 bg-white/30 hover:bg-white/60"
                      : "h-2.5 w-2.5 bg-black/25 hover:bg-black/50"
                }`}
              />
            ))}
          </div>
          <div className="hidden md:flex items-center gap-2 text-[10px] font-tech tracking-[0.16em] uppercase opacity-70">
            {CHAPTERS.map((c, idx) => (
              <React.Fragment key={c.id}>
                <button
                  type="button"
                  onClick={() => setChapter(c.id)}
                  className={`transition-colors cursor-pointer ${
                    chapter === c.id ? "text-[#B89362] font-semibold opacity-100" : ""
                  }`}
                >
                  0{idx + 1}.{" "}
                  {idx === 0
                    ? "Blueprint"
                    : idx === 1
                      ? "Journey"
                      : idx === 2
                        ? "Horizon"
                        : "Cutaway"}
                </button>
                {idx < CHAPTERS.length - 1 && <span className="opacity-30">·</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
