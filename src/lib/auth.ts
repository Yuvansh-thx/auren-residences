import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "./db";

export const SESSION_COOKIE_NAME = "auren_session";
export const VISITOR_COOKIE_NAME = "auren_visitor";

export interface AuthenticatedUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function createSessionForUser(userId: number): {
  token: string;
  expiresAt: string;
} {
  const db = getDb();
  const token = generateToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

  db.prepare(
    "INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)",
  ).run(userId, tokenHash, expiresAt);

  return { token, expiresAt };
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const db = getDb();
  const tokenHash = hashToken(rawToken);
  const row = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.role, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`,
    )
    .get(tokenHash) as
    | (AuthenticatedUser & { expires_at: string })
    | undefined;

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
  };
}

export async function getFavoritesOwnerKey(): Promise<{
  ownerKey: string;
  newVisitorCookie?: string;
}> {
  const user = await getCurrentUser();
  if (user) {
    return { ownerKey: `user:${user.id}` };
  }
  const cookieStore = await cookies();
  const existing = cookieStore.get(VISITOR_COOKIE_NAME)?.value;
  if (existing && /^[a-f0-9]{16,64}$/.test(existing)) {
    return { ownerKey: `visitor:${existing}` };
  }
  const fresh = crypto.randomBytes(16).toString("hex");
  return {
    ownerKey: `visitor:${fresh}`,
    newVisitorCookie: fresh,
  };
}

export async function mergeVisitorFavoritesToUser(userId: number) {
  const cookieStore = await cookies();
  const visitorId = cookieStore.get(VISITOR_COOKIE_NAME)?.value;
  if (!visitorId) return;

  const db = getDb();
  const visitorKey = `visitor:${visitorId}`;
  const userKey = `user:${userId}`;
  const rows = db
    .prepare("SELECT property_id FROM favorites WHERE owner_key = ?")
    .all(visitorKey) as { property_id: number }[];

  for (const row of rows) {
    db.prepare(
      "INSERT OR IGNORE INTO favorites (owner_key, property_id) VALUES (?, ?)",
    ).run(userKey, row.property_id);
  }
  db.prepare("DELETE FROM favorites WHERE owner_key = ?").run(visitorKey);
}
