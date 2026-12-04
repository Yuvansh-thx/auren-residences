import { NextRequest, NextResponse } from "next/server";
import { getDb, mapPropertyRow } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const status = (searchParams.get("status") || "").trim();
    const zone = (searchParams.get("zone") || "").trim();
    const minBedrooms = Number(searchParams.get("minBedrooms") || 0);
    const minPrice = Number(searchParams.get("minPrice") || 0);
    const maxPrice = Number(searchParams.get("maxPrice") || 0);
    const sort = searchParams.get("sort") || "featured";

    const conditions: string[] = [];
    const params: (string | number)[] = [];

    if (search) {
      conditions.push(
        "(LOWER(name) LIKE ? OR LOWER(code) LIKE ? OR LOWER(location) LIKE ? OR LOWER(tagline) LIKE ? OR LOWER(blueprint_summary) LIKE ?)",
      );
      const pattern = `%${search}%`;
      params.push(pattern, pattern, pattern, pattern, pattern);
    }

    if (status && status !== "All") {
      conditions.push("status = ?");
      params.push(status);
    }

    if (zone && zone !== "All") {
      conditions.push("zone = ?");
      params.push(zone);
    }

    if (minBedrooms > 0) {
      conditions.push("bedrooms >= ?");
      params.push(minBedrooms);
    }

    if (minPrice > 0) {
      conditions.push("price >= ?");
      params.push(minPrice);
    }

    if (maxPrice > 0) {
      conditions.push("price <= ?");
      params.push(maxPrice);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    let orderBy = "ORDER BY CASE WHEN code = 'VILLA 07' THEN 0 ELSE 1 END, featured DESC, code ASC";
    if (sort === "price_asc") orderBy = "ORDER BY price ASC";
    else if (sort === "price_desc") orderBy = "ORDER BY price DESC";
    else if (sort === "area_desc") orderBy = "ORDER BY living_area_sqft DESC";
    else if (sort === "code_asc") orderBy = "ORDER BY code ASC";

    const rows = db
      .prepare(`SELECT * FROM properties ${whereClause} ${orderBy}`)
      .all(...params) as Record<string, unknown>[];

    const properties = rows.map(mapPropertyRow);
    return NextResponse.json({ properties, total: properties.length });
  } catch (err) {
    console.error("GET /api/properties error:", err);
    return NextResponse.json(
      { error: "Failed to load residences" },
      { status: 500 },
    );
  }
}
