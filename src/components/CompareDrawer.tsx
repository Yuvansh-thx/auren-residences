"use client";

import React from "react";
import { X } from "lucide-react";
import type { PropertyRecord } from "@/lib/seed-data";

interface CompareDrawerProps {
  open: boolean;
  atmosphere: "sunset" | "midnight";
  selectedProperties: PropertyRecord[];
  onClose: () => void;
  onRemove: (id: number) => void;
  onBookViewing: (p: PropertyRecord) => void;
}

export default function CompareDrawer({
  open,
  atmosphere,
  selectedProperties,
  onClose,
  onRemove,
  onBookViewing,
}: CompareDrawerProps) {
  if (!open || selectedProperties.length === 0) return null;
  const isNight = atmosphere === "midnight";

  const rows: [string, (p: PropertyRecord) => string][] = [
    ["Price", (p) => p.priceFormatted],
    ["Status", (p) => p.status],
    ["Coastal Zone", (p) => p.zone],
    ["Living Area", (p) => `${p.livingAreaSqFt.toLocaleString()} sq ft`],
    ["Terrace Area", (p) => `${p.terraceSqFt.toLocaleString()} sq ft`],
    ["Lot Size", (p) => `${p.lotAcres} acres`],
    ["Bedrooms / Baths", (p) => `${p.bedrooms} / ${p.bathrooms}`],
    ["Infinity Pool", (p) => `${p.poolLengthFt} ft`],
    ["Elevation", (p) => `+${p.elevationFt} ft ASL`],
    ["Orientation", (p) => p.orientation],
    ["Est. Charter Yield", (p) => `${p.estimatedRentalYieldPct}% p.a.`],
    ["Energy Spec", (p) => p.energyRating],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <div
        className={`w-full max-w-5xl rounded-sm border p-6 shadow-2xl max-h-[90vh] overflow-y-auto ${
          isNight
            ? "bg-[#11151B] border-[#B89362]/40 text-[#F2EDE4]"
            : "bg-[#F6F4EF] border-[#B89362]/40 text-[#1F1D1A]"
        }`}
      >
        <div className="flex items-center justify-between border-b border-current/12 pb-4 mb-5">
          <div>
            <p className="font-tech text-[10px] tracking-[0.22em] uppercase text-[#B89362]">
              Architectural Comparison Matrix
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl">
              Side-by-Side Residence Evaluation
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 opacity-60 hover:opacity-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr>
                <th className="w-40 py-2 font-tech text-[10px] uppercase tracking-[0.16em] opacity-60">
                  Parameter
                </th>
                {selectedProperties.map((p) => (
                  <th key={p.id} className="px-3 pb-4 align-top">
                    <div className="relative h-28 overflow-hidden rounded-sm mb-2">
                      <img
                        src={p.heroImage}
                        alt={p.name}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => onRemove(p.id)}
                        className="absolute top-1.5 right-1.5 bg-black/70 text-white px-2 py-0.5 text-[9.5px] font-tech uppercase cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <p className="font-tech text-[10px] text-[#B89362] uppercase">
                      {p.code}
                    </p>
                    <p className="font-editorial text-xl font-normal">
                      {p.name.replace(`${p.code} — `, "")}
                    </p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="font-tech text-xs">
              {rows.map(([label, getter]) => (
                <tr key={label} className="border-t border-current/10">
                  <td className="py-2.5 opacity-65 uppercase text-[10px] tracking-[0.12em]">
                    {label}
                  </td>
                  {selectedProperties.map((p) => (
                    <td key={p.id} className="px-3 py-2.5 font-medium">
                      {getter(p)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-t border-current/15">
                <td className="py-4" />
                {selectedProperties.map((p) => (
                  <td key={p.id} className="px-3 py-4">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onBookViewing(p);
                      }}
                      className="w-full bg-[#B89362] hover:bg-[#A07C4E] text-white py-2 text-[10px] uppercase tracking-[0.16em] cursor-pointer"
                    >
                      Book Viewing
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
