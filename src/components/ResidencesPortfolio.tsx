"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Columns3,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import type { PropertyRecord } from "@/lib/seed-data";

interface ResidencesPortfolioProps {
  atmosphere: "sunset" | "midnight";
  initialProperties: PropertyRecord[];
  favoriteIds: number[];
  compareIds: number[];
  onToggleFavorite: (propertyId: number) => void;
  onToggleCompare: (propertyId: number) => void;
  onInspectProperty: (property: PropertyRecord) => void;
  onBookViewing: (property: PropertyRecord) => void;
  onOpenCompare: () => void;
}

export default function ResidencesPortfolio({
  atmosphere,
  initialProperties,
  favoriteIds,
  compareIds,
  onToggleFavorite,
  onToggleCompare,
  onInspectProperty,
  onBookViewing,
  onOpenCompare,
}: ResidencesPortfolioProps) {
  const isNight = atmosphere === "midnight";
  const [properties, setProperties] = useState<PropertyRecord[]>(initialProperties);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [zone, setZone] = useState("All");
  const [status, setStatus] = useState("All");
  const [minBedrooms, setMinBedrooms] = useState("0");
  const [sort, setSort] = useState("featured");

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (zone !== "All") params.set("zone", zone);
        if (status !== "All") params.set("status", status);
        if (minBedrooms !== "0") params.set("minBedrooms", minBedrooms);
        if (sort) params.set("sort", sort);

        const res = await fetch(`/api/properties?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setProperties(data.properties || []);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error(err);
        }
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, zone, status, minBedrooms, sort]);

  return (
    <section
      id="residences"
      className={`py-20 sm:py-24 transition-colors duration-700 ${
        isNight ? "bg-[#0F1216] text-[#F2EDE4]" : "bg-[#F6F4EF] text-[#1F1D1A]"
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-current/12 pb-8">
          <div>
            <p className="font-tech text-[10.5px] tracking-[0.26em] uppercase text-[#B89362]">
              01 · Private Collection
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-light tracking-[0.06em] uppercase mt-2">
              Architectural Residences
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm opacity-75 max-w-md">
              Eight monolithic coastal villas anchored directly into limestone cliffs,
              available for private acquisition.
            </p>
            {compareIds.length > 0 && (
              <button
                type="button"
                onClick={onOpenCompare}
                className="flex items-center gap-2 bg-[#B89362] hover:bg-[#A07C4E] text-white px-4 py-2 text-[10.5px] font-tech tracking-[0.16em] uppercase transition-all shadow-md cursor-pointer"
              >
                <Columns3 className="h-3.5 w-3.5" />
                Compare ({compareIds.length}/3)
              </button>
            )}
          </div>
        </div>

        {/* Live Database Filter & Search Bar */}
        <div
          className={`mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 p-4 rounded-sm border ${
            isNight
              ? "bg-[#151920] border-white/10"
              : "bg-white/80 border-black/10 shadow-sm"
          }`}
        >
          <div className="lg:col-span-2 relative flex items-center">
            <Search className="h-4 w-4 absolute left-3 opacity-50" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Villa 07, travertine, cliff..."
              className="w-full bg-transparent pl-9 pr-3 py-2 text-xs border border-current/15 focus:border-[#B89362] focus:outline-none"
            />
          </div>

          <select
            value={zone}
            onChange={(e) => setZone(e.target.value)}
            className={`px-3 py-2 text-xs border border-current/15 focus:border-[#B89362] focus:outline-none ${
              isNight ? "bg-[#151920]" : "bg-white"
            }`}
          >
            <option value="All">All Coastal Zones</option>
            <option value="Cliffside West">Cliffside West</option>
            <option value="Peninsula Point">Peninsula Point</option>
            <option value="Cove South">Cove South</option>
            <option value="Ridge Panoramic">Ridge Panoramic</option>
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={`px-3 py-2 text-xs border border-current/15 focus:border-[#B89362] focus:outline-none ${
              isNight ? "bg-[#151920]" : "bg-white"
            }`}
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Private Release">Private Release</option>
            <option value="Reserved">Reserved</option>
          </select>

          <select
            value={minBedrooms}
            onChange={(e) => setMinBedrooms(e.target.value)}
            className={`px-3 py-2 text-xs border border-current/15 focus:border-[#B89362] focus:outline-none ${
              isNight ? "bg-[#151920]" : "bg-white"
            }`}
          >
            <option value="0">Any Bedrooms</option>
            <option value="4">4+ Bedrooms</option>
            <option value="5">5+ Bedrooms</option>
            <option value="6">6+ Bedrooms</option>
          </select>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#B89362] shrink-0" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className={`w-full px-2.5 py-2 text-xs border border-current/15 focus:border-[#B89362] focus:outline-none ${
                isNight ? "bg-[#151920]" : "bg-white"
              }`}
            >
              <option value="featured">Featured First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="area_desc">Largest Area</option>
              <option value="code_asc">Villa 01 – 08</option>
            </select>
          </div>
        </div>

        {/* Portfolio Grid */}
        {loading && properties.length === 0 ? (
          <div className="py-20 text-center font-tech text-xs tracking-[0.2em] uppercase opacity-60">
            Loading Architectural Portfolio...
          </div>
        ) : properties.length === 0 ? (
          <div className="py-20 text-center border border-dashed border-current/20 mt-8">
            <p className="font-editorial text-2xl">
              No residences match your filter parameters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setZone("All");
                setStatus("All");
                setMinBedrooms("0");
              }}
              className="mt-4 bg-[#B89362] text-white px-5 py-2 text-xs font-tech tracking-[0.18em] uppercase cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {properties.map((villa, idx) => {
              const isFav = favoriteIds.includes(villa.id);
              const isCmp = compareIds.includes(villa.id);

              return (
                <motion.article
                  key={villa.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: idx * 0.05 }}
                  className={`group relative flex flex-col overflow-hidden rounded-sm border transition-all duration-500 hover:-translate-y-1.5 ${
                    isNight
                      ? "bg-[#161A22] border-white/10 hover:border-[#B89362]/60"
                      : "bg-white border-black/10 hover:border-[#B89362] shadow-sm hover:shadow-xl"
                  }`}
                >
                  {/* Image Canvas with Continuous Motion */}
                  <div
                    onClick={() => onInspectProperty(villa)}
                    className="relative h-60 overflow-hidden cursor-pointer"
                  >
                    <img
                      src={villa.heroImage}
                      alt={villa.name}
                      className="h-full w-full object-cover animate-ken-burns transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                    {/* Top Status & Favorite/Compare Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span
                        className={`px-2.5 py-1 text-[9.5px] font-tech tracking-[0.18em] uppercase backdrop-blur-md ${
                          villa.status === "Available"
                            ? "bg-[#B89362]/90 text-white"
                            : villa.status === "Private Release"
                              ? "bg-black/75 text-[#E5B87D] border border-[#B89362]/50"
                              : "bg-zinc-800/80 text-zinc-200"
                        }`}
                      >
                        {villa.status}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleCompare(villa.id);
                          }}
                          title="Add to Comparison Matrix"
                          className={`flex h-8 items-center gap-1 rounded-sm px-2 text-[9.5px] font-tech uppercase tracking-[0.1em] backdrop-blur-md border transition-colors cursor-pointer ${
                            isCmp
                              ? "bg-[#B89362] border-[#B89362] text-white"
                              : "bg-black/45 border-white/20 text-white hover:border-[#B89362]"
                          }`}
                        >
                          {isCmp ? <Check className="h-3 w-3" /> : "+"} Compare
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(villa.id);
                          }}
                          title={isFav ? "Remove from Shortlist" : "Save to Shortlist"}
                          className={`flex h-8 w-8 items-center justify-center rounded-sm backdrop-blur-md border transition-colors cursor-pointer ${
                            isFav
                              ? "bg-[#B89362] border-[#B89362] text-white"
                              : "bg-black/45 border-white/20 text-white hover:border-[#B89362]"
                          }`}
                        >
                          <Bookmark
                            className={`h-3.5 w-3.5 ${isFav ? "fill-current" : ""}`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Bottom Overlay Code & Price */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                      <div>
                        <p className="font-tech text-[10px] tracking-[0.2em] uppercase text-[#E5B87D]">
                          {villa.code} · {villa.zone}
                        </p>
                        <h3 className="font-editorial text-xl tracking-wide">
                          {villa.name.replace(`${villa.code} — `, "")}
                        </h3>
                      </div>
                      <span className="font-tech text-sm font-medium">
                        {villa.priceFormatted}
                      </span>
                    </div>
                  </div>

                  {/* Specs Strip */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="text-xs opacity-75 line-clamp-2 leading-relaxed">
                        {villa.blueprintSummary}
                      </p>

                      <div className="mt-4 grid grid-cols-3 gap-2 border-y border-current/10 py-2.5 text-center font-tech">
                        <div>
                          <span className="block text-[9px] opacity-55 uppercase">
                            Living
                          </span>
                          <span className="text-xs font-medium">
                            {villa.livingAreaSqFt.toLocaleString()} ft²
                          </span>
                        </div>
                        <div>
                          <span className="block text-[9px] opacity-55 uppercase">
                            Beds / Baths
                          </span>
                          <span className="text-xs font-medium">
                            {villa.bedrooms} / {villa.bathrooms}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[9px] opacity-55 uppercase">
                            Pool
                          </span>
                          <span className="text-xs font-medium">
                            {villa.poolLengthFt} ft
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onInspectProperty(villa)}
                        className="flex items-center justify-center gap-1 border border-current/20 hover:border-[#B89362] py-2 text-[10px] font-tech tracking-[0.14em] uppercase transition-colors cursor-pointer"
                      >
                        3D Dossier
                        <ArrowUpRight className="h-3 w-3 text-[#B89362]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onBookViewing(villa)}
                        className="bg-[#B89362] hover:bg-[#A07C4E] text-white py-2 text-[10px] font-tech tracking-[0.14em] uppercase transition-colors cursor-pointer"
                      >
                        Book Viewing
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
