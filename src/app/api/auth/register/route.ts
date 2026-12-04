import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  createSessionForUser,
  hashPassword,
  mergeVisitorFavoritesToUser,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");
    const phone = String(body?.phone || "").trim();

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 },
      );
    }
    if (!email.includes("@") || email.length < 5) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 },
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 },
      );
    }

    const db = getDb();
    const existing = db
      .prepare("SELECT id FROM users WHERE LOWER(email) = ?")
      .get(email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }

    const passwordHash = hashPassword(password);
    const result = db
      .prepare(
        "INSERT INTO users (name, email, password_hash, phone) VALUES (?, ?, ?, ?)",
      )
      .run(name, email, passwordHash, phone);

    const userId = Number(result.lastInsertRowid);
    await mergeVisitorFavoritesToUser(userId);
    const { token, expiresAt } = createSessionForUser(userId);

    const res = NextResponse.json(
      {
        user: { id: userId, name, email, phone, role: "client" },
      },
      { status: 201 },
    );

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      expires: new Date(expiresAt),
    });

    return res;
  } catch (err) {
    console.error("POST /api/auth/register error:", err);
    return NextResponse.json(
      { error: "Unable to create account" },
      { status: 500 },
    );
  }
}
