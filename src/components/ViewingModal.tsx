"use client";

import React, { useEffect, useState } from "react";
import { Calendar, CheckCircle2, Clock, Sparkles, X } from "lucide-react";
import type { PropertyRecord } from "@/lib/seed-data";

interface ViewingModalProps {
  open: boolean;
  atmosphere: "sunset" | "midnight";
  properties: PropertyRecord[];
  initialProperty: PropertyRecord | null;
  defaultUser?: { name: string; email: string; phone?: string } | null;
  onClose: () => void;
  onBooked: () => void;
}

interface SlotInfo {
  slot: string;
  available: boolean;
}

export default function ViewingModal({
  open,
  atmosphere,
  properties,
  initialProperty,
  defaultUser,
  onClose,
  onBooked,
}: ViewingModalProps) {
  const isNight = atmosphere === "midnight";
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const [propertyId, setPropertyId] = useState<number>(
    initialProperty?.id || properties[0]?.id || 1,
  );
  const [preferredDate, setPreferredDate] = useState(tomorrow);
  const [slots, setSlots] = useState<SlotInfo[]>([]);
  const [timeSlot, setTimeSlot] = useState("17:30 CET (Golden Hour)");
  const [viewingType, setViewingType] = useState("On-Site Architectural Tour");
  const [guestName, setGuestName] = useState(defaultUser?.name || "");
  const [guestEmail, setGuestEmail] = useState(defaultUser?.email || "");
  const [guestPhone, setGuestPhone] = useState(defaultUser?.phone || "");
  const [guestsCount, setGuestsCount] = useState(2);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    confirmationCode: string;
    propertyName: string;
    preferredDate: string;
    timeSlot: string;
  } | null>(null);

  useEffect(() => {
    if (initialProperty) {
      setPropertyId(initialProperty.id);
    }
  }, [initialProperty]);

  useEffect(() => {
    if (defaultUser) {
      if (!guestName) setGuestName(defaultUser.name);
      if (!guestEmail) setGuestEmail(defaultUser.email);
      if (!guestPhone && defaultUser.phone) setGuestPhone(defaultUser.phone);
    }
  }, [defaultUser, guestName, guestEmail, guestPhone]);

  useEffect(() => {
    if (!open || !propertyId || !preferredDate) return;
    fetch(`/api/viewings?propertyId=${propertyId}&date=${preferredDate}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.slots)) {
          setSlots(data.slots);
          const firstAvail = data.slots.find((s: SlotInfo) => s.available);
          if (
            firstAvail &&
            !data.slots.some((s: SlotInfo) => s.slot === timeSlot && s.available)
          ) {
            setTimeSlot(firstAvail.slot);
          }
        }
      })
      .catch(console.error);
  }, [open, propertyId, preferredDate, timeSlot]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/viewings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId,
          guestName,
          guestEmail,
          guestPhone,
          viewingType,
          preferredDate,
          timeSlot,
          guestsCount,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to reserve slot.");
      } else {
        setConfirmation(data.viewing);
        onBooked();
      }
    } catch {
      setErrorMsg("Network error while scheduling viewing.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <div
        className={`relative w-full max-w-xl rounded-sm border p-6 sm:p-8 shadow-2xl max-h-[92vh] overflow-y-auto ${
          isNight
            ? "bg-[#11151B] border-[#B89362]/40 text-[#F2EDE4]"
            : "bg-[#F6F4EF] border-[#B89362]/40 text-[#1F1D1A]"
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-current/12 pb-4">
          <div>
            <p className="font-tech text-[10px] tracking-[0.22em] uppercase text-[#B89362]">
              Private Viewing Concierge
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl mt-0.5">
              Book a Private Architectural Inspection
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmation(null);
              onClose();
            }}
            className="p-1 opacity-60 hover:opacity-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {confirmation ? (
          <div className="py-8 text-center space-y-4">
            <CheckCircle2 className="h-12 w-12 text-[#B89362] mx-auto" />
            <p className="font-tech text-xs tracking-[0.22em] uppercase text-[#B89362]">
              Confirmed · Reference {confirmation.confirmationCode}
            </p>
            <h3 className="font-editorial text-3xl">
              Your Private Viewing Is Reserved
            </h3>
            <p className="text-sm opacity-80 max-w-md mx-auto">
              {confirmation.propertyName} on{" "}
              <strong>{confirmation.preferredDate}</strong> at{" "}
              <strong>{confirmation.timeSlot}</strong>. Our senior architectural
              advisor will greet you upon arrival.
            </p>
            <button
              type="button"
              onClick={() => {
                setConfirmation(null);
                onClose();
              }}
              className="mt-4 bg-[#B89362] hover:bg-[#A07C4E] text-white px-7 py-2.5 text-[11px] font-semibold tracking-[0.18em] uppercase cursor-pointer"
            >
              Return to Residences
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-tech text-[10px] uppercase tracking-[0.16em] opacity-70 mb-1">
                  Residence
                </label>
                <select
                  value={propertyId}
                  onChange={(e) => setPropertyId(Number(e.target.value))}
                  className={`w-full px-3 py-2 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none ${
                    isNight ? "bg-[#0B0E12]" : "bg-white"
                  }`}
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} — {p.priceFormatted}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-tech text-[10px] uppercase tracking-[0.16em] opacity-70 mb-1">
                  Viewing Format
                </label>
                <select
                  value={viewingType}
                  onChange={(e) => setViewingType(e.target.value)}
                  className={`w-full px-3 py-2 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none ${
                    isNight ? "bg-[#0B0E12]" : "bg-white"
                  }`}
                >
                  <option value="On-Site Architectural Tour">
                    On-Site Architectural Tour
                  </option>
                  <option value="Private Helicopter Arrival">
                    Private Helicopter Arrival
                  </option>
                  <option value="Live 3D Virtual Walkthrough">
                    Live 3D Virtual Walkthrough
                  </option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-tech text-[10px] uppercase tracking-[0.16em] opacity-70 mb-1">
                  <Calendar className="inline h-3 w-3 mr-1 text-[#B89362]" />
                  Preferred Date
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().slice(0, 10)}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full bg-transparent px-3 py-2 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-tech text-[10px] uppercase tracking-[0.16em] opacity-70 mb-1">
                  Party Size
                </label>
                <select
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(Number(e.target.value))}
                  className={`w-full px-3 py-2 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none ${
                    isNight ? "bg-[#0B0E12]" : "bg-white"
                  }`}
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "Guest" : "Guests"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-tech text-[10px] uppercase tracking-[0.16em] opacity-70 mb-2">
                <Clock className="inline h-3 w-3 mr-1 text-[#B89362]" />
                Live Time Slot Availability
              </label>
              <div className="grid grid-cols-2 gap-2">
                {slots.map((s) => (
                  <button
                    key={s.slot}
                    type="button"
                    disabled={!s.available}
                    onClick={() => setTimeSlot(s.slot)}
                    className={`px-3 py-2 text-left text-[11px] font-tech border transition-all cursor-pointer ${
                      !s.available
                        ? "opacity-35 line-through border-current/10 cursor-not-allowed"
                        : timeSlot === s.slot
                          ? "bg-[#B89362] text-white border-[#B89362]"
                          : "border-current/20 hover:border-[#B89362]"
                    }`}
                  >
                    {s.slot}
                    {!s.available && (
                      <span className="block text-[9px] uppercase">Reserved</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Full Name *"
                className="bg-transparent px-3 py-2 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none"
              />
              <input
                type="email"
                required
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="Email Address *"
                className="bg-transparent px-3 py-2 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none"
              />
            </div>

            <input
              type="tel"
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
              placeholder="Direct Phone / Concierge Contact"
              className="w-full bg-transparent px-3 py-2 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none"
            />

            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Special preferences (twilight illumination test, yacht mooring inspection, CAD briefing...)"
              className="w-full bg-transparent px-3 py-2 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none"
            />

            {errorMsg && <p className="text-xs text-red-500">{errorMsg}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#B89362] hover:bg-[#A07C4E] disabled:opacity-60 text-white py-3 text-[11px] font-semibold tracking-[0.2em] uppercase flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {submitting ? "Reserving Slot..." : "Confirm Private Viewing"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
