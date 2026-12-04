import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const viewingId = Number(id);
    if (!Number.isInteger(viewingId) || viewingId <= 0) {
      return NextResponse.json({ error: "Invalid viewing ID" }, { status: 400 });
    }

    const user = await getCurrentUser();
    const body = await request.json();
    const confirmationCode = String(body?.confirmationCode || "").trim().toUpperCase();
    const nextStatus = body?.status ? String(body.status) : undefined;
    const nextDate = body?.preferredDate ? String(body.preferredDate) : undefined;
    const nextSlot = body?.timeSlot ? String(body.timeSlot) : undefined;

    const db = getDb();
    const existing = db
      .prepare("SELECT * FROM viewings WHERE id = ?")
      .get(viewingId) as Record<string, unknown> | undefined;

    if (!existing) {
      return NextResponse.json({ error: "Viewing not found" }, { status: 404 });
    }

    const ownsByUser =
      user &&
      (Number(existing.user_id) === user.id ||
        String(existing.guest_email).toLowerCase() === user.email.toLowerCase());
    const ownsByCode =
      confirmationCode &&
      confirmationCode === String(existing.confirmation_code).toUpperCase();

    if (!ownsByUser && !ownsByCode) {
      return NextResponse.json(
        { error: "Unauthorized to modify this viewing" },
        { status: 403 },
      );
    }

    if (nextStatus === "Cancelled") {
      db.prepare("UPDATE viewings SET status = 'Cancelled' WHERE id = ?").run(
        viewingId,
      );
      return NextResponse.json({ ok: true, status: "Cancelled" });
    }

    if (nextDate && nextSlot) {
      const conflict = db
        .prepare(
          `SELECT id FROM viewings
           WHERE property_id = ? AND preferred_date = ? AND time_slot = ? AND id != ? AND status != 'Cancelled'`,
        )
        .get(Number(existing.property_id), nextDate, nextSlot, viewingId);
      if (conflict) {
        return NextResponse.json(
          { error: "Selected reschedule slot is unavailable." },
          { status: 409 },
        );
      }
      db.prepare(
        "UPDATE viewings SET preferred_date = ?, time_slot = ?, status = 'Rescheduled' WHERE id = ?",
      ).run(nextDate, nextSlot, viewingId);
      return NextResponse.json({
        ok: true,
        status: "Rescheduled",
        preferredDate: nextDate,
        timeSlot: nextSlot,
      });
    }

    return NextResponse.json({ error: "No valid update fields" }, { status: 400 });
  } catch (err) {
    console.error("PATCH /api/viewings/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update viewing" },
      { status: 500 },
    );
  }
}
