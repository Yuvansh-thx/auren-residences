"use client";

import React, { useState } from "react";
import { Calendar, CheckCircle2, MapPin, Users } from "lucide-react";
import type { EventRecord } from "@/lib/seed-data";

interface CommunitySalonsProps {
  atmosphere: "sunset" | "midnight";
  initialEvents: EventRecord[];
  defaultUser?: { name: string; email: string } | null;
}

export default function CommunitySalons({
  atmosphere,
  initialEvents,
  defaultUser,
}: CommunitySalonsProps) {
  const isNight = atmosphere === "midnight";
  const [events, setEvents] = useState<EventRecord[]>(initialEvents);
  const [rsvpEvent, setRsvpEvent] = useState<EventRecord | null>(null);
  const [name, setName] = useState(defaultUser?.name || "");
  const [email, setEmail] = useState(defaultUser?.email || "");
  const [guests, setGuests] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpEvent) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: rsvpEvent.id,
          name,
          email,
          guests,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "RSVP failed" });
      } else {
        setEvents((prev) =>
          prev.map((ev) => (ev.id === rsvpEvent.id ? data.event : ev)),
        );
        setFeedback({
          type: "ok",
          text: `Invitation confirmed for ${rsvpEvent.title}.`,
        });
      }
    } catch {
      setFeedback({ type: "err", text: "Connection error." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="community"
      className={`py-20 sm:py-24 border-t transition-colors duration-700 ${
        isNight
          ? "bg-[#0F1216] border-white/10 text-[#F2EDE4]"
          : "bg-[#F6F4EF] border-[#1F1D1A]/10 text-[#1F1D1A]"
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="font-tech text-[10.5px] tracking-[0.26em] uppercase text-[#B89362]">
              05 · Auren Society & Salons
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-light tracking-[0.06em] uppercase mt-2">
              Private Architectural Previews
            </h2>
          </div>
          <p className="text-sm opacity-75 max-w-md">
            Intimate twilight walkthroughs, material craft previews, and coastal
            collector gatherings hosted on the peninsula.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {events.map((ev) => (
            <div
              key={ev.id}
              className={`group flex flex-col justify-between overflow-hidden rounded-sm border transition-all duration-500 hover:-translate-y-1 ${
                isNight
                  ? "bg-[#161B23] border-white/12 hover:border-[#B89362]"
                  : "bg-white border-black/10 hover:border-[#B89362] shadow-sm"
              }`}
            >
              <div>
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={ev.image}
                    alt={ev.title}
                    className="h-full w-full object-cover animate-ken-burns transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <span className="absolute top-3 left-3 bg-[#B89362] px-2.5 py-1 text-[9.5px] font-tech tracking-[0.18em] uppercase text-white">
                    {ev.category}
                  </span>
                  <span className="absolute bottom-3 left-3 font-tech text-[10px] tracking-[0.16em] uppercase text-[#E5B87D]">
                    {ev.spotsRemaining} of {ev.capacity} Invitations Remaining
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="font-editorial text-2xl leading-snug">
                    {ev.title}
                  </h3>
                  <p className="font-tech text-[10px] tracking-[0.14em] uppercase text-[#B89362] mt-1">
                    {ev.subtitle}
                  </p>
                  <p className="mt-3 text-xs opacity-75 leading-relaxed">
                    {ev.description}
                  </p>

                  <div className="mt-4 space-y-1.5 font-tech text-[10.5px] opacity-75">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-[#B89362]" />
                      <span>{ev.eventDate}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-[#B89362]" />
                      <span>{ev.location}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5">
                <button
                  type="button"
                  disabled={ev.spotsRemaining <= 0}
                  onClick={() => {
                    setRsvpEvent(ev);
                    setFeedback(null);
                  }}
                  className="w-full border border-[#B89362] hover:bg-[#B89362] hover:text-white disabled:opacity-40 py-2.5 text-[10.5px] font-tech tracking-[0.18em] uppercase transition-colors cursor-pointer"
                >
                  {ev.spotsRemaining > 0
                    ? "Request Invitation"
                    : "Salon Capacity Full"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Inline RSVP Modal */}
        {rsvpEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div
              className={`w-full max-w-md rounded-sm border p-6 shadow-2xl ${
                isNight
                  ? "bg-[#151A22] border-[#B89362]/40 text-[#F2EDE4]"
                  : "bg-[#F6F4EF] border-[#B89362]/40 text-[#1F1D1A]"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-tech text-[10px] uppercase tracking-[0.2em] text-[#B89362]">
                    Salon Invitation Request
                  </p>
                  <h3 className="font-editorial text-2xl mt-1">
                    {rsvpEvent.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setRsvpEvent(null)}
                  className="text-sm opacity-60 hover:opacity-100 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleRsvpSubmit} className="mt-5 space-y-3.5">
                <div>
                  <label className="block font-tech text-[10px] uppercase tracking-[0.15em] opacity-70 mb-1">
                    Guest Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Elena Vance"
                    className="w-full bg-transparent px-3 py-2 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-tech text-[10px] uppercase tracking-[0.15em] opacity-70 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="elena@privateoffice.com"
                    className="w-full bg-transparent px-3 py-2 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-tech text-[10px] uppercase tracking-[0.15em] opacity-70 mb-1">
                    Guests Count
                  </label>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#B89362]" />
                    <select
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className={`w-full px-3 py-2 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none ${
                        isNight ? "bg-[#0F1216]" : "bg-white"
                      }`}
                    >
                      {[1, 2, 3, 4]
                        .filter((n) => n <= rsvpEvent.spotsRemaining)
                        .map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? "Guest" : "Guests"}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                {feedback && (
                  <div
                    className={`flex items-center gap-2 p-2.5 text-xs border ${
                      feedback.type === "ok"
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-500"
                        : "border-red-500/40 bg-red-500/10 text-red-400"
                    }`}
                  >
                    {feedback.type === "ok" && (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    )}
                    <span>{feedback.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#B89362] hover:bg-[#A07C4E] text-white py-2.5 text-[11px] font-semibold tracking-[0.2em] uppercase transition-colors cursor-pointer"
                >
                  {submitting ? "Confirming..." : "Confirm Invitation"}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
