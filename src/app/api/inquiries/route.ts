import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ inquiries: [] });
    }
    const db = getDb();
    const rows = db
      .prepare(
        `SELECT i.id, i.reference_code as referenceCode, i.property_id as propertyId,
                i.inquiry_type as inquiryType, i.budget_range as budgetRange,
                i.message, i.status, i.created_at as createdAt,
                p.name as propertyName, p.code as propertyCode
         FROM inquiries i
         LEFT JOIN properties p ON p.id = i.property_id
         WHERE i.user_id = ? OR LOWER(i.email) = LOWER(?)
         ORDER BY i.created_at DESC`,
      )
      .all(user.id, user.email);

    return NextResponse.json({ inquiries: rows });
  } catch (err) {
    console.error("GET /api/inquiries error:", err);
    return NextResponse.json(
      { error: "Failed to load inquiries" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim();
    const phone = String(body?.phone || "").trim();
    const inquiryType = String(
      body?.inquiryType || "Architectural Dossier Request",
    ).trim();
    const budgetRange = String(body?.budgetRange || "").trim();
    const message = String(body?.message || "").trim();
    const propertyId = body?.propertyId ? Number(body.propertyId) : null;
    const attachedCalc = body?.attachedCalc
      ? JSON.stringify(body.attachedCalc)
      : null;

    if (name.length < 2 || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please provide a valid name and email address." },
        { status: 400 },
      );
    }
    if (message.length < 5) {
      return NextResponse.json(
        { error: "Please include a brief note for our advisory desk." },
        { status: 400 },
      );
    }

    const db = getDb();
    const user = await getCurrentUser();
    const referenceCode = `INQ-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    const result = db
      .prepare(
        `INSERT INTO inquiries (
          reference_code, user_id, property_id, name, email, phone,
          inquiry_type, budget_range, message, attached_calc_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        referenceCode,
        user?.id ?? null,
        propertyId,
        name,
        email,
        phone,
        inquiryType,
        budgetRange,
        message,
        attachedCalc,
      );

    return NextResponse.json(
      {
        inquiry: {
          id: Number(result.lastInsertRowid),
          referenceCode,
          inquiryType,
          status: "Received",
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("POST /api/inquiries error:", err);
    return NextResponse.json(
      { error: "Failed to submit inquiry" },
      { status: 500 },
    );
  }
}
