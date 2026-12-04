"use client";

import React from "react";
import { Bookmark, Moon, Sun, User } from "lucide-react";

export interface NavUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
}

interface NavbarProps {
  atmosphere: "sunset" | "midnight";
  onToggleAtmosphere: (mode: "sunset" | "midnight") => void;
  favoritesCount: number;
  user: NavUser | null;
  onOpenAuth: () => void;
  onOpenPortal: () => void;
  onOpenBooking: () => void;
  onSelectHome: () => void;
}

export default function Navbar({
  atmosphere,
  onToggleAtmosphere,
  favoritesCount,
  user,
  onOpenAuth,
  onOpenPortal,
  onOpenBooking,
  onSelectHome,
}: NavbarProps) {
  const isNight = atmosphere === "midnight";

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-700 backdrop-blur-md border-b ${
        isNight
          ? "bg-[#0F1216]/85 border-white/10 text-[#F2EDE4]"
          : "bg-[#F6F4EF]/88 border-[#1F1D1A]/10 text-[#1F1D1A]"
      }`}
    >
      <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between px-4 sm:px-8">
        {/* Left Crest + Nav */}
        <div className="flex items-center gap-8 lg:gap-12">
          <a
            href="#hero-stage"
            onClick={onSelectHome}
            className="group flex flex-col leading-none focus:outline-none"
          >
            <span className="font-editorial text-2xl sm:text-[26px] font-normal tracking-[0.22em]">
              AUREN
            </span>
            <span
              className={`mt-0.5 text-[8.5px] font-medium tracking-[0.38em] transition-colors ${
                isNight ? "text-[#C9A875]" : "text-[#7A6A56]"
              }`}
            >
              RESIDENCES
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-6 lg:gap-7 text-[11px] font-medium tracking-[0.2em] uppercase">
            {[
              { label: "Home", href: "#hero-stage" },
              { label: "Residences", href: "#residences" },
              { label: "Masterplan", href: "#masterplan" },
              { label: "Craft", href: "#craft" },
              { label: "Advisory", href: "#calculator" },
              { label: "Community", href: "#community" },
              { label: "Contact", href: "#contact" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="relative py-1 transition-opacity hover:opacity-70 after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[#B89362] after:transition-all after:duration-300 hover:after:w-full"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          {/* Global Sunset / Midnight Mode Toggle */}
          <div
            className={`hidden sm:flex items-center rounded-full p-0.5 border text-[10px] tracking-[0.16em] uppercase transition-colors ${
              isNight
                ? "border-white/15 bg-white/5"
                : "border-black/10 bg-black/[0.04]"
            }`}
          >
            <button
              type="button"
              onClick={() => onToggleAtmosphere("sunset")}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 transition-all ${
                !isNight
                  ? "bg-[#B89362] text-white shadow-sm"
                  : "text-white/60 hover:text-white"
              }`}
            >
              <Sun className="h-3 w-3" />
              Sunset
            </button>
            <button
              type="button"
              onClick={() => onToggleAtmosphere("midnight")}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 transition-all ${
                isNight
                  ? "bg-[#1E2733] text-[#E6C08A] border border-[#B89362]/40 shadow-sm"
                  : "text-[#5C574F] hover:text-[#1F1D1A]"
              }`}
            >
              <Moon className="h-3 w-3" />
              Midnight
            </button>
          </div>

          {/* Shortlist Button */}
          <button
            type="button"
            onClick={onOpenPortal}
            title="Saved Shortlist & Portal"
            className={`relative flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-[11px] font-medium tracking-[0.15em] uppercase transition-colors border ${
              isNight
                ? "border-white/15 hover:border-[#B89362]"
                : "border-black/10 hover:border-[#B89362]"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5 text-[#B89362]" />
            <span className="hidden lg:inline">Shortlist</span>
            <span className="font-tech text-[10px] text-[#B89362]">
              ({favoritesCount})
            </span>
          </button>

          {/* Auth / Portal */}
          {user ? (
            <button
              type="button"
              onClick={onOpenPortal}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium tracking-[0.14em] uppercase transition-opacity hover:opacity-80`}
            >
              <User className="h-3.5 w-3.5 text-[#B89362]" />
              <span className="hidden sm:inline max-w-[100px] truncate">
                {user.name.split(" ")[0]}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden sm:flex items-center gap-2 px-2 py-1.5 text-[10.5px] font-medium tracking-[0.16em] uppercase opacity-85 hover:opacity-100 transition-opacity"
            >
              <span>Log In</span>
              <span className="opacity-35">|</span>
              <span>Sign Up</span>
            </button>
          )}

          {/* Primary Bronze CTA */}
          <button
            type="button"
            onClick={onOpenBooking}
            className="bg-[#B89362] hover:bg-[#A37E50] text-white px-3.5 sm:px-5 py-2.5 text-[10px] sm:text-[10.5px] font-semibold tracking-[0.18em] uppercase transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer"
          >
            Book a Private Viewing
          </button>
        </div>
      </div>
    </header>
  );
}
