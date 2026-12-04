"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import type { PropertyRecord } from "@/lib/seed-data";

interface ContactFooterSectionProps {
  atmosphere: "sunset" | "midnight";
  properties: PropertyRecord[];
  defaultUser?: { name: string; email: string; phone?: string } | null;
}

export default function ContactFooterSection({
  atmosphere,
  properties,
  defaultUser,
}: ContactFooterSectionProps) {
  const isNight = atmosphere === "midnight";

  // Private Advisory Inquiry State
  const [name, setName] = useState(defaultUser?.name || "");
  const [email, setEmail] = useState(defaultUser?.email || "");
  const [phone, setPhone] = useState(defaultUser?.phone || "");
  const [propertyId, setPropertyId] = useState<string>("");
  const [inquiryType, setInquiryType] = useState("CAD Floorplans & Dossier");
  const [message, setMessage] = useState("");
  const [inqSending, setInqSending] = useState(false);
  const [inqRef, setInqRef] = useState<string | null>(null);
  const [inqError, setInqError] = useState<string | null>(null);

  // Newsletter State
  const [newsEmail, setNewsEmail] = useState("");
  const [newsMsg, setNewsMsg] = useState<string | null>(null);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInqSending(true);
    setInqError(null);
    setInqRef(null);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          propertyId: propertyId ? Number(propertyId) : null,
          inquiryType,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setInqError(data.error || "Unable to send inquiry");
      } else {
        setInqRef(data.inquiry?.referenceCode || "RECEIVED");
        setMessage("");
      }
    } catch {
      setInqError("Connection error.");
    } finally {
      setInqSending(false);
    }
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsMsg(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newsEmail }),
      });
      const data = await res.json();
      if (res.ok) {
        setNewsMsg(data.message);
        setNewsEmail("");
      } else {
        setNewsMsg(data.error || "Subscription failed");
      }
    } catch {
      setNewsMsg("Unable to connect");
    }
  };

  return (
    <footer
      id="contact"
      className={`border-t transition-colors duration-700 ${
        isNight
          ? "bg-[#0B0D11] border-white/10 text-[#F2EDE4]"
          : "bg-[#E6E0D4] border-[#1F1D1A]/12 text-[#1F1D1A]"
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Studio Brand & Offices */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="font-editorial text-4xl tracking-[0.22em]">
                AUREN
              </span>
              <span className="block font-tech text-[10px] tracking-[0.38em] text-[#B89362] mt-1">
                ARCHITECTURAL RESIDENCES
              </span>
            </div>

            <p className="text-sm opacity-80 leading-relaxed max-w-md">
              Auren creates generational coastal architecture where monolithic
              travertine stone, precision acoustic glazing, and living sea light
              converge.
            </p>

            <div className="space-y-2.5 font-tech text-xs opacity-80">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-[#B89362]" />
                <span>Cap d&apos;Auren Peninsula · Côte d&apos;Azur, France</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#B89362]" />
                <span>+33 4 93 00 48 12 · Private Aviation & Yacht Desk</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#B89362]" />
                <span>advisory@aurenresidences.com</span>
              </div>
            </div>

            {/* Newsletter Dispatch */}
            <div className="pt-4 border-t border-current/12 max-w-md">
              <p className="font-tech text-[10px] tracking-[0.2em] uppercase text-[#B89362] mb-2">
                Receive Architectural Releases & Private Offerings
              </p>
              <form onSubmit={handleNewsletter} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={newsEmail}
                  onChange={(e) => setNewsEmail(e.target.value)}
                  placeholder="private@office.com"
                  className="flex-1 bg-transparent px-3 py-2 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-[#B89362] hover:bg-[#A07C4E] text-white px-4 py-2 text-[10px] font-tech tracking-[0.16em] uppercase flex items-center gap-1 cursor-pointer"
                >
                  Join <ArrowRight className="h-3 w-3" />
                </button>
              </form>
              {newsMsg && (
                <p className="mt-2 text-xs text-[#B89362]">{newsMsg}</p>
              )}
            </div>
          </div>

          {/* Right Direct Advisory Inquiry Form */}
          <div
            className={`lg:col-span-7 rounded-sm border p-6 sm:p-8 ${
              isNight
                ? "bg-[#13171E] border-white/12"
                : "bg-white/90 border-black/10 shadow-sm"
            }`}
          >
            <p className="font-tech text-[10px] tracking-[0.24em] uppercase text-[#B89362]">
              Private Advisory Desk
            </p>
            <h3 className="font-editorial text-2xl sm:text-3xl mt-1">
              Request Architectural Plans or Submit an Inquiry
            </h3>

            <form
              onSubmit={handleInquirySubmit}
              className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name *"
                className="bg-transparent px-3.5 py-2.5 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address *"
                className="bg-transparent px-3.5 py-2.5 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Direct Phone / WhatsApp"
                className="bg-transparent px-3.5 py-2.5 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none"
              />
              <select
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className={`px-3.5 py-2.5 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none ${
                  isNight ? "bg-[#0F1216]" : "bg-white"
                }`}
              >
                <option value="">General Portfolio Inquiry</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} — {p.priceFormatted}
                  </option>
                ))}
              </select>

              <select
                value={inquiryType}
                onChange={(e) => setInquiryType(e.target.value)}
                className={`sm:col-span-2 px-3.5 py-2.5 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none ${
                  isNight ? "bg-[#0F1216]" : "bg-white"
                }`}
              >
                <option value="CAD Floorplans & Dossier">
                  Request Complete CAD Floorplans & Material Dossier
                </option>
                <option value="Formal Acquisition Interest">
                  Register Formal Acquisition Interest / Offer
                </option>
                <option value="Private Helicopter Transfer">
                  Arrange Private Aviation / Yacht Inspection
                </option>
              </select>

              <textarea
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share preferred timing, architectural requirements, or questions for our principal architect..."
                className="sm:col-span-2 bg-transparent px-3.5 py-2.5 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none"
              />

              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="submit"
                  disabled={inqSending}
                  className="bg-[#B89362] hover:bg-[#A07C4E] disabled:opacity-60 text-white px-7 py-3 text-[11px] font-semibold tracking-[0.2em] uppercase transition-colors cursor-pointer"
                >
                  {inqSending ? "Transmitting..." : "Submit to Advisory Desk"}
                </button>

                {inqError && <p className="text-xs text-red-500">{inqError}</p>}
                {inqRef && (
                  <p className="flex items-center gap-1.5 text-xs text-emerald-500">
                    <CheckCircle2 className="h-4 w-4" />
                    Logged in database (Reference: {inqRef})
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>

        <div className="mt-16 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-current/12 pt-6 font-tech text-[10px] tracking-[0.18em] uppercase opacity-60">
          <span>© 2026 AUREN RESIDENCES · ALL ARCHITECTURAL RIGHTS RESERVED</span>
          <span>MONACO · CAP D&apos;AUREN · ZURICH</span>
        </div>
      </div>
    </footer>
  );
}
