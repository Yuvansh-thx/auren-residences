import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export const VIEWING_TIME_SLOTS = [
  "10:00 CET (Morning Light)",
  "13:30 CET (Zenith Sun)",
  "17:30 CET (Golden Hour)",
  "20:30 CET (Midnight Glow)",
];

export async function GET(request: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(request.url);
    const propertyId = Number(searchParams.get("propertyId") || 0);
    const date = (searchParams.get("date") || "").trim();
    const code = (searchParams.get("code") || "").trim().toUpperCase();

    if (propertyId > 0 && date) {
      const takenRows = db
        .prepare(
          `SELECT time_slot as timeSlot
           FROM viewings
           WHERE property_id = ? AND preferred_date = ? AND status != 'Cancelled'`,
        )
        .all(propertyId, date) as { timeSlot: string }[];
      const taken = new Set(takenRows.map((r) => r.timeSlot));

      return NextResponse.json({
        date,
        propertyId,
        slots: VIEWING_TIME_SLOTS.map((slot) => ({
          slot,
          available: !taken.has(slot),
        })),
      });
    }

    if (code) {
      const row = db
        .prepare(
          `SELECT v.*, p.name as propertyName, p.code as propertyCode, p.slug as propertySlug
           FROM viewings v
           JOIN properties p ON p.id = v.property_id
           WHERE v.confirmation_code = ?`,
        )
        .get(code) as Record<string, unknown> | undefined;

      if (!row) {
        return NextResponse.json(
          { error: "Confirmation code not found" },
          { status: 404 },
        );
      }
      return NextResponse.json({ viewing: row });
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ viewings: [] });
    }

    const rows = db
      .prepare(
        `SELECT v.id, v.confirmation_code as confirmationCode, v.property_id as propertyId,
                v.guest_name as guestName, v.guest_email as guestEmail, v.guest_phone as guestPhone,
                v.viewing_type as viewingType, v.preferred_date as preferredDate,
                v.time_slot as timeSlot, v.guests_count as guestsCount, v.notes, v.status,
                v.created_at as createdAt, p.name as propertyName, p.code as propertyCode,
                p.slug as propertySlug, p.hero_image as propertyImage
         FROM viewings v
         JOIN properties p ON p.id = v.property_id
         WHERE v.user_id = ? OR LOWER(v.guest_email) = LOWER(?)
         ORDER BY v.preferred_date ASC, v.created_at DESC`,
      )
      .all(user.id, user.email) as Record<string, unknown>[];

    return NextResponse.json({ viewings: rows });
  } catch (err) {
    console.error("GET /api/viewings error:", err);
    return NextResponse.json(
      { error: "Failed to load viewings" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const propertyId = Number(body?.propertyId);
    const guestName = String(body?.guestName || "").trim();
    const guestEmail = String(body?.guestEmail || "").trim();
    const guestPhone = String(body?.guestPhone || "").trim();
    const viewingType = String(
      body?.viewingType || "On-Site Architectural Tour",
    ).trim();
    const preferredDate = String(body?.preferredDate || "").trim();
    const timeSlot = String(body?.timeSlot || "").trim();
    const guestsCount = Math.max(1, Math.min(8, Number(body?.guestsCount || 2)));
    const notes = String(body?.notes || "").trim();

    if (!Number.isInteger(propertyId) || propertyId <= 0) {
      return NextResponse.json(
        { error: "Please select a residence." },
        { status: 400 },
      );
    }
    if (guestName.length < 2 || !guestEmail.includes("@")) {
      return NextResponse.json(
        { error: "Please provide a valid full name and email address." },
        { status: 400 },
      );
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
      return NextResponse.json(
        { error: "Please choose a valid viewing date." },
        { status: 400 },
      );
    }
    if (!timeSlot) {
      return NextResponse.json(
        { error: "Please select a preferred time slot." },
        { status: 400 },
      );
    }

    const db = getDb();
    const user = await getCurrentUser();
    const property = db
      .prepare("SELECT id, name, code, slug FROM properties WHERE id = ?")
      .get(propertyId) as
      | { id: number; name: string; code: string; slug: string }
      | undefined;

    if (!property) {
      return NextResponse.json(
        { error: "Selected residence not found." },
        { status: 404 },
      );
    }

    db.exec("BEGIN IMMEDIATE");
    try {
      const conflict = db
        .prepare(
          `SELECT id FROM viewings
           WHERE property_id = ? AND preferred_date = ? AND time_slot = ? AND status != 'Cancelled'`,
        )
        .get(propertyId, preferredDate, timeSlot);

      if (conflict) {
        db.exec("ROLLBACK");
        return NextResponse.json(
          {
            error:
              "This time slot has already been reserved for this residence. Please select another slot.",
          },
          { status: 409 },
        );
      }

      const confirmationCode = `AUR-${crypto
        .randomBytes(3)
        .toString("hex")
        .toUpperCase()}`;

      const result = db
        .prepare(
          `INSERT INTO viewings (
            confirmation_code, user_id, property_id, guest_name, guest_email,
            guest_phone, viewing_type, preferred_date, time_slot, guests_count, notes
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          confirmationCode,
          user?.id ?? null,
          propertyId,
          guestName,
          guestEmail,
          guestPhone,
          viewingType,
          preferredDate,
          timeSlot,
          guestsCount,
          notes,
        );

      db.exec("COMMIT");

      return NextResponse.json(
        {
          viewing: {
            id: Number(result.lastInsertRowid),
            confirmationCode,
            propertyId: property.id,
            propertyName: property.name,
            propertyCode: property.code,
            propertySlug: property.slug,
            guestName,
            guestEmail,
            viewingType,
            preferredDate,
            timeSlot,
            guestsCount,
            status: "Confirmed",
          },
        },
        { status: 201 },
      );
    } catch (innerErr) {
      db.exec("ROLLBACK");
      throw innerErr;
    }
  } catch (err) {
    console.error("POST /api/viewings error:", err);
    return NextResponse.json(
      { error: "Unable to complete viewing booking" },
      { status: 500 },
    );
  }
}
