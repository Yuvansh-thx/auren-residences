"use client";

import React, { useState } from "react";
import { Bookmark, Check, Compass, Image as ImageIcon, Layers, X } from "lucide-react";
import type { FloorplanRoom, PropertyRecord } from "@/lib/seed-data";
import VillaThreeStage from "./VillaThreeStage";

interface PropertyDossierModalProps {
  property: PropertyRecord | null;
  atmosphere: "sunset" | "midnight";
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
  onClose: () => void;
  onBookViewing: (property: PropertyRecord) => void;
}

export default function PropertyDossierModal({
  property,
  atmosphere,
  isFavorite,
  onToggleFavorite,
  onClose,
  onBookViewing,
}: PropertyDossierModalProps) {
  const isNight = atmosphere === "midnight";
  const [tab, setTab] = useState<"3d" | "gallery" | "rooms">("3d");
  const [cutaway, setCutaway] = useState(0.82);
  const [wireframe, setWireframe] = useState(false);
  const [activeRoom, setActiveRoom] = useState<FloorplanRoom | null>(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  if (!property) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-md">
      <div
        className={`relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-sm border shadow-2xl ${
          isNight
            ? "bg-[#11151B] border-[#B89362]/40 text-[#F2EDE4]"
            : "bg-[#F6F4EF] border-[#B89362]/40 text-[#1F1D1A]"
        }`}
      >
        {/* Top Dossier Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-current/12 px-5 py-4">
          <div>
            <p className="font-tech text-[10px] tracking-[0.22em] uppercase text-[#B89362]">
              {property.code} · {property.location} · {property.status}
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl mt-0.5">
              {property.name}
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="font-tech text-sm sm:text-base font-medium mr-2">
              {property.priceFormatted}
            </span>

            <button
              type="button"
              onClick={() => onToggleFavorite(property.id)}
              className={`flex items-center gap-1.5 border px-3 py-1.5 text-[10px] font-tech uppercase tracking-[0.15em] transition-colors cursor-pointer ${
                isFavorite
                  ? "bg-[#B89362] border-[#B89362] text-white"
                  : "border-current/20 hover:border-[#B89362]"
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${isFavorite ? "fill-current" : ""}`}
              />
              {isFavorite ? "Saved" : "Shortlist"}
            </button>

            <button
              type="button"
              onClick={() => onBookViewing(property)}
              className="bg-[#B89362] hover:bg-[#A07C4E] text-white px-4 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] cursor-pointer"
            >
              Book Viewing
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close dossier"
              className="p-1.5 opacity-65 hover:opacity-100 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="flex items-center gap-1 border-b border-current/12 px-5 py-2 font-tech text-[10.5px] tracking-[0.16em] uppercase">
          <button
            type="button"
            onClick={() => setTab("3d")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 transition-colors cursor-pointer ${
              tab === "3d"
                ? "bg-[#B89362] text-white"
                : "opacity-70 hover:opacity-100"
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            3D Isometric Cutaway
          </button>
          <button
            type="button"
            onClick={() => setTab("gallery")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 transition-colors cursor-pointer ${
              tab === "gallery"
                ? "bg-[#B89362] text-white"
                : "opacity-70 hover:opacity-100"
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Architectural Gallery ({property.gallery.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("rooms")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 transition-colors cursor-pointer ${
              tab === "rooms"
                ? "bg-[#B89362] text-white"
                : "opacity-70 hover:opacity-100"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Spaces & Engineering
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === "3d" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-8 relative h-[400px] sm:h-[460px] rounded-sm border border-current/15 overflow-hidden">
                <VillaThreeStage
                  atmosphere={atmosphere}
                  cutawayAmount={cutaway}
                  wireframeMode={wireframe}
                  rooms={property.floorplanRooms}
                  activeRoomId={activeRoom?.id || null}
                  onSelectRoom={setActiveRoom}
                  villaScaleSeed={property.id}
                />

                <div
                  className={`absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 rounded-sm px-4 py-2 backdrop-blur-md border ${
                    isNight
                      ? "bg-black/60 border-white/15"
                      : "bg-white/80 border-black/10"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-tech text-[10px] uppercase tracking-[0.15em]">
                      Roof Cutaway
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={cutaway}
                      onChange={(e) => setCutaway(Number(e.target.value))}
                      className="w-28 accent-[#B89362] cursor-pointer"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setWireframe((w) => !w)}
                    className={`px-3 py-1 font-tech text-[10px] uppercase tracking-[0.14em] border cursor-pointer ${
                      wireframe
                        ? "bg-[#B89362] text-white border-[#B89362]"
                        : "border-current/25"
                    }`}
                  >
                    {wireframe ? "Solid Travertine" : "CAD Wireframe"}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col justify-between gap-4">
                <div>
                  <p className="font-editorial text-xl leading-snug">
                    {property.tagline}
                  </p>
                  <p className="mt-2 text-xs opacity-80 leading-relaxed">
                    {property.blueprintSummary}
                  </p>

                  <div className="mt-4 space-y-2">
                    <p className="font-tech text-[9.5px] uppercase tracking-[0.18em] text-[#B89362]">
                      Click Room to Highlight in 3D
                    </p>
                    {property.floorplanRooms.map((rm) => (
                      <button
                        key={rm.id}
                        type="button"
                        onClick={() =>
                          setActiveRoom(activeRoom?.id === rm.id ? null : rm)
                        }
                        className={`w-full rounded-sm border p-2.5 text-left transition-colors cursor-pointer ${
                          activeRoom?.id === rm.id
                            ? "border-[#B89362] bg-[#B89362]/15"
                            : "border-current/12 hover:border-[#B89362]/50"
                        }`}
                      >
                        <div className="flex justify-between font-tech text-[10.5px]">
                          <span className="font-medium">{rm.name}</span>
                          <span className="text-[#B89362]">
                            {rm.areaSqFt.toLocaleString()} ft²
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] opacity-70">
                          {rm.level} · {rm.dimensions} · {rm.material}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "gallery" && (
            <div className="space-y-4">
              <div className="relative h-[380px] sm:h-[450px] overflow-hidden rounded-sm border border-current/12">
                <img
                  src={property.gallery[activePhotoIdx] || property.heroImage}
                  alt={property.name}
                  className="h-full w-full object-cover animate-ken-burns"
                />
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {property.gallery.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePhotoIdx(idx)}
                    className={`h-20 overflow-hidden rounded-sm border-2 transition-all cursor-pointer ${
                      activePhotoIdx === idx
                        ? "border-[#B89362] scale-[1.02]"
                        : "border-transparent opacity-65 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${property.code} view ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "rooms" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-editorial text-2xl mb-3">
                  Technical Specifications
                </h3>
                <dl className="space-y-2 font-tech text-xs">
                  {[
                    ["Architect", property.architect],
                    ["Completion", String(property.yearBuilt)],
                    ["Living Area", `${property.livingAreaSqFt.toLocaleString()} sq ft`],
                    ["Terrace Decks", `${property.terraceSqFt.toLocaleString()} sq ft`],
                    ["Plot Area", `${property.lotAcres} acres`],
                    ["Bedrooms / Bathrooms", `${property.bedrooms} / ${property.bathrooms}`],
                    ["Infinity Pool", `${property.poolLengthFt} ft Zero-Edge Saltwater`],
                    ["Energy Rating", property.energyRating],
                    ["Projected Charter Yield", `${property.estimatedRentalYieldPct}% p.a.`],
                    ["Annual Estate HOA", `$${property.hoaAnnual.toLocaleString()}`],
                  ].map(([k, v]) => (
                    <div
                      key={k}
                      className="flex justify-between border-b border-current/10 py-1.5"
                    >
                      <dt className="opacity-65">{k}</dt>
                      <dd className="font-medium text-right">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div>
                <h3 className="font-editorial text-2xl mb-3">
                  Architectural Signatures
                </h3>
                <ul className="space-y-3">
                  {property.highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm leading-relaxed opacity-85"
                    >
                      <Check className="h-4 w-4 text-[#B89362] mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
