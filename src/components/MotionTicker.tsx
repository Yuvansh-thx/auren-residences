"use client";

import React from "react";

interface MotionTickerProps {
  atmosphere: "sunset" | "midnight";
  stats: {
    totalResidences: number;
    availableResidences: number;
    totalPortfolioValue: number;
    avgLivingAreaSqFt: number;
    activeViewings: number;
  } | null;
}

export default function MotionTicker({ atmosphere, stats }: MotionTickerProps) {
  const isNight = atmosphere === "midnight";
  const items = [
    "CAP D'AUREN PENINSULA",
    `${stats ? stats.availableResidences : 6} OF ${stats ? stats.totalResidences : 8} SANCTUARIES AVAILABLE`,
    "ROMAN NAVONA TRAVERTINE",
    "MOTORIZED SKY-FRAME GLAZING",
    `AVG RESIDENCE ${stats ? stats.avgLivingAreaSqFt.toLocaleString() : "6,738"} SQ FT`,
    "NET-ZERO GEOTHERMAL & SOLAR ARCHITECTURE",
    "PRIVATE HELIPAD & SHELTERED YACHT MOORING",
    `${stats ? stats.activeViewings : 1} PRIVATE VIEWINGS SCHEDULED`,
  ];

  return (
    <div
      className={`relative overflow-hidden border-y py-3.5 transition-colors duration-700 ${
        isNight
          ? "bg-[#13171E] border-white/10 text-[#DFD8CA]"
          : "bg-[#E7E1D6] border-[#1F1D1A]/10 text-[#2B2722]"
      }`}
    >
      <div className="flex w-max animate-marquee whitespace-nowrap">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center">
            {items.map((text, idx) => (
              <span
                key={`${dup}-${idx}`}
                className="flex items-center font-tech text-[10.5px] tracking-[0.24em] uppercase"
              >
                <span className="px-6">{text}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#B89362]" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
