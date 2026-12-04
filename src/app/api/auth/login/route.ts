import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  createSessionForUser,
  mergeVisitorFavoritesToUser,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 },
      );
    }

    const db = getDb();
    const row = db
      .prepare(
        "SELECT id, name, email, phone, role, password_hash FROM users WHERE LOWER(email) = ?",
      )
      .get(email) as
      | {
          id: number;
          name: string;
          email: string;
          phone: string;
          role: string;
          password_hash: string;
        }
      | undefined;

    if (!row || !verifyPassword(password, row.password_hash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 },
      );
    }

    await mergeVisitorFavoritesToUser(row.id);
    const { token, expiresAt } = createSessionForUser(row.id);

    const res = NextResponse.json({
      user: {
        id: row.id,
        name: row.name,
        email: row.email,
        phone: row.phone,
        role: row.role,
      },
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      expires: new Date(expiresAt),
    });

    return res;
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return NextResponse.json(
      { error: "Authentication failed" },
      { status: 500 },
    );
  }
}
