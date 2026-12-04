import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getFavoritesOwnerKey, VISITOR_COOKIE_NAME } from "@/lib/auth";

export async function GET() {
  try {
    const { ownerKey, newVisitorCookie } = await getFavoritesOwnerKey();
    const db = getDb();
    const rows = db
      .prepare("SELECT property_id FROM favorites WHERE owner_key = ?")
      .all(ownerKey) as { property_id: number }[];

    const res = NextResponse.json({
      favoriteIds: rows.map((r) => Number(r.property_id)),
    });

    if (newVisitorCookie) {
      res.cookies.set(VISITOR_COOKIE_NAME, newVisitorCookie, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 90,
      });
    }
    return res;
  } catch (err) {
    console.error("GET /api/favorites error:", err);
    return NextResponse.json(
      { error: "Failed to fetch shortlist" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const propertyId = Number(body?.propertyId);
    if (!Number.isInteger(propertyId) || propertyId <= 0) {
      return NextResponse.json({ error: "Invalid propertyId" }, { status: 400 });
    }

    const db = getDb();
    const exists = db
      .prepare("SELECT id FROM properties WHERE id = ?")
      .get(propertyId);
    if (!exists) {
      return NextResponse.json({ error: "Residence not found" }, { status: 404 });
    }

    const { ownerKey, newVisitorCookie } = await getFavoritesOwnerKey();
    const current = db
      .prepare(
        "SELECT id FROM favorites WHERE owner_key = ? AND property_id = ?",
      )
      .get(ownerKey, propertyId) as { id: number } | undefined;

    let saved = false;
    if (current) {
      db.prepare("DELETE FROM favorites WHERE id = ?").run(current.id);
      saved = false;
    } else {
      db.prepare(
        "INSERT INTO favorites (owner_key, property_id) VALUES (?, ?)",
      ).run(ownerKey, propertyId);
      saved = true;
    }

    const rows = db
      .prepare("SELECT property_id FROM favorites WHERE owner_key = ?")
      .all(ownerKey) as { property_id: number }[];

    const res = NextResponse.json({
      saved,
      favoriteIds: rows.map((r) => Number(r.property_id)),
    });

    if (newVisitorCookie) {
      res.cookies.set(VISITOR_COOKIE_NAME, newVisitorCookie, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 90,
      });
    }
    return res;
  } catch (err) {
    console.error("POST /api/favorites error:", err);
    return NextResponse.json(
      { error: "Failed to update shortlist" },
      { status: 500 },
    );
  }
}
