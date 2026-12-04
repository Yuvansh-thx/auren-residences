"use client";

import React, { useEffect, useState } from "react";
import { Bookmark, Calendar, LogOut, Trash2, UserCheck, X } from "lucide-react";
import type { PropertyRecord } from "@/lib/seed-data";
import type { NavUser } from "./Navbar";

interface UserViewingItem {
  id: number;
  confirmationCode: string;
  propertyName: string;
  propertyCode: string;
  preferredDate: string;
  timeSlot: string;
  viewingType: string;
  status: string;
}

interface AuthPortalModalProps {
  open: boolean;
  initialMode: "auth" | "portal";
  atmosphere: "sunset" | "midnight";
  user: NavUser | null;
  properties: PropertyRecord[];
  favoriteIds: number[];
  onClose: () => void;
  onAuthSuccess: (user: NavUser) => void;
  onLogout: () => void;
  onToggleFavorite: (id: number) => void;
  onInspectProperty: (p: PropertyRecord) => void;
}

export default function AuthPortalModal({
  open,
  initialMode,
  atmosphere,
  user,
  properties,
  favoriteIds,
  onClose,
  onAuthSuccess,
  onLogout,
  onToggleFavorite,
  onInspectProperty,
}: AuthPortalModalProps) {
  const isNight = atmosphere === "midnight";
  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [portalTab, setPortalTab] = useState<"shortlist" | "viewings">(
    initialMode === "portal" ? "shortlist" : "viewings",
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [viewings, setViewings] = useState<UserViewingItem[]>([]);

  useEffect(() => {
    if (!open || !user) return;
    fetch("/api/viewings")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.viewings)) {
          setViewings(data.viewings);
        }
      })
      .catch(console.error);
  }, [open, user]);

  if (!open) return null;

  const savedVillas = properties.filter((p) => favoriteIds.includes(p.id));

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const endpoint =
        authTab === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          authTab === "login"
            ? { email, password }
            : { name, email, phone, password },
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Authentication error");
      } else {
        onAuthSuccess(data.user);
      }
    } catch {
      setErrorMsg("Connection failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelViewing = async (id: number) => {
    const res = await fetch(`/api/viewings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Cancelled" }),
    });
    if (res.ok) {
      setViewings((prev) =>
        prev.map((v) => (v.id === id ? { ...v, status: "Cancelled" } : v)),
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/65 backdrop-blur-sm">
      <div
        className={`relative h-full w-full max-w-md overflow-y-auto border-l p-6 shadow-2xl ${
          isNight
            ? "bg-[#11151B] border-white/15 text-[#F2EDE4]"
            : "bg-[#F6F4EF] border-black/15 text-[#1F1D1A]"
        }`}
      >
        <div className="flex items-center justify-between border-b border-current/12 pb-4">
          <div>
            <p className="font-tech text-[10px] tracking-[0.22em] uppercase text-[#B89362]">
              Auren Client Suite
            </p>
            <h2 className="font-editorial text-2xl mt-0.5">
              {user ? `Welcome, ${user.name}` : "Private Collector Access"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 opacity-60 hover:opacity-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Portal Tabs when logged in OR Shortlist preview for guests */}
        <div className="mt-4 flex gap-2 border-b border-current/12 pb-3 font-tech text-[10px] uppercase tracking-[0.16em]">
          <button
            type="button"
            onClick={() => setPortalTab("shortlist")}
            className={`flex items-center gap-1.5 px-3 py-1.5 border cursor-pointer ${
              portalTab === "shortlist"
                ? "bg-[#B89362] text-white border-[#B89362]"
                : "border-current/15"
            }`}
          >
            <Bookmark className="h-3 w-3" />
            Shortlist ({savedVillas.length})
          </button>
          <button
            type="button"
            onClick={() => setPortalTab("viewings")}
            className={`flex items-center gap-1.5 px-3 py-1.5 border cursor-pointer ${
              portalTab === "viewings"
                ? "bg-[#B89362] text-white border-[#B89362]"
                : "border-current/15"
            }`}
          >
            <Calendar className="h-3 w-3" />
            {user ? `My Viewings (${viewings.length})` : "Account Access"}
          </button>
        </div>

        {/* Shortlist View */}
        {portalTab === "shortlist" && (
          <div className="mt-5 space-y-3">
            {savedVillas.length === 0 ? (
              <p className="text-xs opacity-70 py-8 text-center border border-dashed border-current/20">
                Your shortlist is currently empty. Bookmark any residence card
                to save it here.
              </p>
            ) : (
              savedVillas.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center gap-3 rounded-sm border border-current/12 p-2.5"
                >
                  <img
                    src={v.heroImage}
                    alt={v.name}
                    className="h-16 w-20 object-cover rounded-sm shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-tech text-[9.5px] text-[#B89362] uppercase">
                      {v.code} · {v.priceFormatted}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onInspectProperty(v);
                      }}
                      className="font-editorial text-lg truncate hover:text-[#B89362] block text-left cursor-pointer"
                    >
                      {v.name}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(v.id)}
                    title="Remove"
                    className="p-1.5 opacity-60 hover:opacity-100 hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* Authenticated Viewings List OR Auth Form */}
        {portalTab === "viewings" && (
          <div className="mt-5">
            {user ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between border border-[#B89362]/30 bg-[#B89362]/10 p-3 text-xs">
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-[#B89362]" />
                    <span>{user.email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="flex items-center gap-1 font-tech text-[10px] uppercase tracking-[0.14em] text-[#B89362] hover:underline cursor-pointer"
                  >
                    <LogOut className="h-3 w-3" /> Sign Out
                  </button>
                </div>

                {viewings.length === 0 ? (
                  <p className="text-xs opacity-70 py-8 text-center border border-dashed border-current/20">
                    No private viewings booked yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {viewings.map((vw) => (
                      <div
                        key={vw.id}
                        className="rounded-sm border border-current/15 p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between font-tech text-[10px]">
                          <span className="text-[#B89362] font-medium">
                            {vw.confirmationCode} · {vw.propertyCode}
                          </span>
                          <span
                            className={`px-2 py-0.5 uppercase ${
                              vw.status === "Cancelled"
                                ? "bg-red-500/15 text-red-400"
                                : "bg-emerald-500/15 text-emerald-500"
                            }`}
                          >
                            {vw.status}
                          </span>
                        </div>
                        <p className="font-editorial text-lg">
                          {vw.propertyName}
                        </p>
                        <p className="text-xs opacity-75">
                          {vw.preferredDate} · {vw.timeSlot}
                        </p>
                        <p className="font-tech text-[10px] opacity-60">
                          {vw.viewingType}
                        </p>
                        {vw.status !== "Cancelled" && (
                          <button
                            type="button"
                            onClick={() => handleCancelViewing(vw.id)}
                            className="mt-2 font-tech text-[10px] uppercase tracking-[0.14em] text-red-400 hover:underline cursor-pointer"
                          >
                            Cancel Viewing
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab("login");
                      setErrorMsg(null);
                    }}
                    className={`py-2 font-tech text-[10.5px] uppercase tracking-[0.16em] border cursor-pointer ${
                      authTab === "login"
                        ? "bg-[#B89362] text-white border-[#B89362]"
                        : "border-current/20"
                    }`}
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab("register");
                      setErrorMsg(null);
                    }}
                    className={`py-2 font-tech text-[10.5px] uppercase tracking-[0.16em] border cursor-pointer ${
                      authTab === "register"
                        ? "bg-[#B89362] text-white border-[#B89362]"
                        : "border-current/20"
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                  {authTab === "register" && (
                    <>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full Name *"
                        className="w-full bg-transparent px-3 py-2.5 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none"
                      />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Direct Phone (optional)"
                        className="w-full bg-transparent px-3 py-2.5 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none"
                      />
                    </>
                  )}
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address *"
                    className="w-full bg-transparent px-3 py-2.5 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password (min. 6 characters) *"
                    className="w-full bg-transparent px-3 py-2.5 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none"
                  />

                  {errorMsg && (
                    <p className="text-xs text-red-500">{errorMsg}</p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#B89362] hover:bg-[#A07C4E] text-white py-3 text-[11px] font-semibold tracking-[0.2em] uppercase cursor-pointer"
                  >
                    {loading
                      ? "Authenticating..."
                      : authTab === "login"
                        ? "Sign In to Client Portal"
                        : "Register Private Account"}
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
