import React from "react";
import { getDb, mapEventRow, mapPropertyRow } from "@/lib/db";
import { getCurrentUser, getFavoritesOwnerKey } from "@/lib/auth";
import AurenClientApp from "@/components/AurenClientApp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = getDb();

  const propertyRows = db
    .prepare(
      "SELECT * FROM properties ORDER BY CASE WHEN code = 'VILLA 07' THEN 0 ELSE 1 END, featured DESC, code ASC",
    )
    .all() as Record<string, unknown>[];
  const properties = propertyRows.map(mapPropertyRow);

  const eventRows = db
    .prepare("SELECT * FROM events ORDER BY id ASC")
    .all() as Record<string, unknown>[];
  const events = eventRows.map(mapEventRow);

  const user = await getCurrentUser();
  const { ownerKey } = await getFavoritesOwnerKey();
  const favRows = db
    .prepare("SELECT property_id FROM favorites WHERE owner_key = ?")
    .all(ownerKey) as { property_id: number }[];
  const favoriteIds = favRows.map((r) => Number(r.property_id));

  const viewingRow = db
    .prepare("SELECT COUNT(*) as count FROM viewings WHERE status != 'Cancelled'")
    .get() as { count: number };

  const stats = {
    totalResidences: properties.length,
    availableResidences: properties.filter((p) => p.status === "Available").length,
    totalPortfolioValue: properties.reduce((acc, p) => acc + p.price, 0),
    avgLivingAreaSqFt: Math.round(
      properties.reduce((acc, p) => acc + p.livingAreaSqFt, 0) /
        Math.max(1, properties.length),
    ),
    activeViewings: Number(viewingRow.count),
  };

  return (
    <AurenClientApp
      initialProperties={properties}
      initialEvents={events}
      initialUser={user}
      initialFavoriteIds={favoriteIds}
      initialStats={stats}
    />
  );
}
