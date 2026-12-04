import { NextResponse } from "next/server";
import { getDb, mapPropertyRow } from "@/lib/db";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    const db = getDb();
    const row = db
      .prepare("SELECT * FROM properties WHERE slug = ?")
      .get(slug) as Record<string, unknown> | undefined;

    if (!row) {
      return NextResponse.json({ error: "Residence not found" }, { status: 404 });
    }

    const property = mapPropertyRow(row);
    const bookedSlots = db
      .prepare(
        `SELECT preferred_date as date, time_slot as timeSlot
         FROM viewings
         WHERE property_id = ? AND status != 'Cancelled'`,
      )
      .all(property.id) as { date: string; timeSlot: string }[];

    return NextResponse.json({ property, bookedSlots });
  } catch (err) {
    console.error("GET /api/properties/[slug] error:", err);
    return NextResponse.json(
      { error: "Failed to fetch residence dossier" },
      { status: 500 },
    );
  }
}
