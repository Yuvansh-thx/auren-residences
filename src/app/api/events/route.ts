import { NextRequest, NextResponse } from "next/server";
import { getDb, mapEventRow } from "@/lib/db";

export async function GET() {
  try {
    const db = getDb();
    const rows = db
      .prepare("SELECT * FROM events ORDER BY id ASC")
      .all() as Record<string, unknown>[];
    return NextResponse.json({ events: rows.map(mapEventRow) });
  } catch (err) {
    console.error("GET /api/events error:", err);
    return NextResponse.json(
      { error: "Failed to load events" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const eventId = Number(body?.eventId);
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const guests = Math.max(1, Math.min(4, Number(body?.guests || 1)));

    if (!Number.isInteger(eventId) || eventId <= 0) {
      return NextResponse.json({ error: "Invalid event" }, { status: 400 });
    }
    if (name.length < 2 || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please provide a valid name and email." },
        { status: 400 },
      );
    }

    const db = getDb();
    db.exec("BEGIN IMMEDIATE");
    try {
      const event = db
        .prepare("SELECT id, title, spots_remaining FROM events WHERE id = ?")
        .get(eventId) as
        | { id: number; title: string; spots_remaining: number }
        | undefined;

      if (!event) {
        db.exec("ROLLBACK");
        return NextResponse.json({ error: "Event not found" }, { status: 404 });
      }

      const dup = db
        .prepare("SELECT id FROM event_rsvps WHERE event_id = ? AND email = ?")
        .get(eventId, email);
      if (dup) {
        db.exec("ROLLBACK");
        return NextResponse.json(
          { error: "You have already registered for this salon." },
          { status: 409 },
        );
      }

      if (event.spots_remaining < guests) {
        db.exec("ROLLBACK");
        return NextResponse.json(
          { error: "Not enough guest invitations remaining." },
          { status: 409 },
        );
      }

      db.prepare(
        "INSERT INTO event_rsvps (event_id, name, email, guests) VALUES (?, ?, ?, ?)",
      ).run(eventId, name, email, guests);

      db.prepare(
        "UPDATE events SET spots_remaining = spots_remaining - ? WHERE id = ?",
      ).run(guests, eventId);

      db.exec("COMMIT");

      const updated = db
        .prepare("SELECT * FROM events WHERE id = ?")
        .get(eventId) as Record<string, unknown>;

      return NextResponse.json(
        { event: mapEventRow(updated), message: "Invitation confirmed" },
        { status: 201 },
      );
    } catch (innerErr) {
      db.exec("ROLLBACK");
      throw innerErr;
    }
  } catch (err) {
    console.error("POST /api/events error:", err);
    return NextResponse.json(
      { error: "Unable to confirm RSVP" },
      { status: 500 },
    );
  }
}
