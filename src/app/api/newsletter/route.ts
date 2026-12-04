import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    if (!email.includes("@") || email.length < 5) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    const db = getDb();
    db.prepare(
      "INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)",
    ).run(email);

    return NextResponse.json(
      { ok: true, message: "Welcome to the Auren Private Dispatch." },
      { status: 201 },
    );
  } catch (err) {
    console.error("POST /api/newsletter error:", err);
    return NextResponse.json(
      { error: "Unable to subscribe right now" },
      { status: 500 },
    );
  }
}
