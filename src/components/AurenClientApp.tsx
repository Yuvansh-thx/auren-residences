"use client";

import React, { useEffect, useState } from "react";
import type { EventRecord, PropertyRecord } from "@/lib/seed-data";
import Navbar, { type NavUser } from "./Navbar";
import HeroOdysseyStage from "./HeroOdysseyStage";
import MotionTicker from "./MotionTicker";
import ResidencesPortfolio from "./ResidencesPortfolio";
import InteractiveMasterplan from "./InteractiveMasterplan";
import MaterialityLab from "./MaterialityLab";
import FinancialSuite from "./FinancialSuite";
import CommunitySalons from "./CommunitySalons";
import ContactFooterSection from "./ContactFooterSection";
import PropertyDossierModal from "./PropertyDossierModal";
import ViewingModal from "./ViewingModal";
import AuthPortalModal from "./AuthPortalModal";
import CompareDrawer from "./CompareDrawer";
import ConciergeWidget from "./ConciergeWidget";

interface AurenClientAppProps {
  initialProperties: PropertyRecord[];
  initialEvents: EventRecord[];
  initialUser: NavUser | null;
  initialFavoriteIds: number[];
  initialStats: {
    totalResidences: number;
    availableResidences: number;
    totalPortfolioValue: number;
    avgLivingAreaSqFt: number;
    activeViewings: number;
  };
}

export default function AurenClientApp({
  initialProperties,
  initialEvents,
  initialUser,
  initialFavoriteIds,
  initialStats,
}: AurenClientAppProps) {
  const [atmosphere, setAtmosphere] = useState<"sunset" | "midnight">("midnight");
  const [user, setUser] = useState<NavUser | null>(initialUser);
  const [favoriteIds, setFavoriteIds] = useState<number[]>(initialFavoriteIds);
  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [stats, setStats] = useState(initialStats);

  // Modals & Drawers
  const [dossierProperty, setDossierProperty] = useState<PropertyRecord | null>(
    null,
  );
  const [viewingOpen, setViewingOpen] = useState(false);
  const [viewingTarget, setViewingTarget] = useState<PropertyRecord | null>(null);
  const [portalOpen, setPortalOpen] = useState(false);
  const [portalMode, setPortalMode] = useState<"auth" | "portal">("auth");
  const [compareOpen, setCompareOpen] = useState(false);

  const refreshStats = () => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => {
        if (d.summary) setStats(d.summary);
      })
      .catch(console.error);
  };

  const refreshFavorites = () => {
    fetch("/api/favorites")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.favoriteIds)) setFavoriteIds(d.favoriteIds);
      })
      .catch(console.error);
  };

  useEffect(() => {
    refreshFavorites();
  }, [user]);

  const handleToggleFavorite = async (propertyId: number) => {
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyId }),
      });
      const data = await res.json();
      if (Array.isArray(data.favoriteIds)) {
        setFavoriteIds(data.favoriteIds);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleCompare = (propertyId: number) => {
    setCompareIds((prev) => {
      if (prev.includes(propertyId)) {
        return prev.filter((id) => id !== propertyId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), propertyId];
      }
      return [...prev, propertyId];
    });
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setPortalOpen(false);
  };

  const openBookModal = (property?: PropertyRecord) => {
    setViewingTarget(property || initialProperties[0] || null);
    setDossierProperty(null);
    setViewingOpen(true);
  };

  const selectedCompareProperties = initialProperties.filter((p) =>
    compareIds.includes(p.id),
  );

  return (
    <div
      className={`min-h-screen transition-colors duration-700 ${
        atmosphere === "midnight" ? "bg-[#0F1216]" : "bg-[#F6F4EF]"
      }`}
    >
      <Navbar
        atmosphere={atmosphere}
        onToggleAtmosphere={setAtmosphere}
        favoritesCount={favoriteIds.length}
        user={user}
        onOpenAuth={() => {
          setPortalMode("auth");
          setPortalOpen(true);
        }}
        onOpenPortal={() => {
          setPortalMode("portal");
          setPortalOpen(true);
        }}
        onOpenBooking={() => openBookModal()}
        onSelectHome={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      />

      <main>
        <HeroOdysseyStage
          properties={initialProperties}
          atmosphere={atmosphere}
          onChangeAtmosphere={setAtmosphere}
          onInspectProperty={(p) => setDossierProperty(p)}
          onBookViewing={(p) => openBookModal(p)}
        />

        <MotionTicker atmosphere={atmosphere} stats={stats} />

        <ResidencesPortfolio
          atmosphere={atmosphere}
          initialProperties={initialProperties}
          favoriteIds={favoriteIds}
          compareIds={compareIds}
          onToggleFavorite={handleToggleFavorite}
          onToggleCompare={handleToggleCompare}
          onInspectProperty={(p) => setDossierProperty(p)}
          onBookViewing={(p) => openBookModal(p)}
          onOpenCompare={() => setCompareOpen(true)}
        />

        <InteractiveMasterplan
          atmosphere={atmosphere}
          properties={initialProperties}
          onInspectProperty={(p) => setDossierProperty(p)}
          onBookViewing={(p) => openBookModal(p)}
        />

        <MaterialityLab atmosphere={atmosphere} />

        <FinancialSuite
          atmosphere={atmosphere}
          properties={initialProperties}
          defaultUser={user}
        />

        <CommunitySalons
          atmosphere={atmosphere}
          initialEvents={initialEvents}
          defaultUser={user}
        />
      </main>

      <ContactFooterSection
        atmosphere={atmosphere}
        properties={initialProperties}
        defaultUser={user}
      />

      {/* Interactive Modals & Widgets */}
      <PropertyDossierModal
        property={dossierProperty}
        atmosphere={atmosphere}
        isFavorite={
          dossierProperty ? favoriteIds.includes(dossierProperty.id) : false
        }
        onToggleFavorite={handleToggleFavorite}
        onClose={() => setDossierProperty(null)}
        onBookViewing={(p) => openBookModal(p)}
      />

      <ViewingModal
        open={viewingOpen}
        atmosphere={atmosphere}
        properties={initialProperties}
        initialProperty={viewingTarget}
        defaultUser={user}
        onClose={() => setViewingOpen(false)}
        onBooked={refreshStats}
      />

      <AuthPortalModal
        open={portalOpen}
        initialMode={portalMode}
        atmosphere={atmosphere}
        user={user}
        properties={initialProperties}
        favoriteIds={favoriteIds}
        onClose={() => setPortalOpen(false)}
        onAuthSuccess={(u) => {
          setUser(u);
          refreshFavorites();
        }}
        onLogout={handleLogout}
        onToggleFavorite={handleToggleFavorite}
        onInspectProperty={(p) => setDossierProperty(p)}
      />

      <CompareDrawer
        open={compareOpen}
        atmosphere={atmosphere}
        selectedProperties={selectedCompareProperties}
        onClose={() => setCompareOpen(false)}
        onRemove={handleToggleCompare}
        onBookViewing={(p) => openBookModal(p)}
      />

      <ConciergeWidget
        atmosphere={atmosphere}
        properties={initialProperties}
        onInspectProperty={(p) => setDossierProperty(p)}
        onBookViewing={(p) => openBookModal(p)}
      />
    </div>
  );
}
