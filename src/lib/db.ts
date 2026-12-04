import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import {
  INITIAL_EVENTS,
  INITIAL_PROPERTIES,
  type EventRecord,
  type PropertyRecord,
} from "./seed-data";

function resolveDbPath(): string {
  const localDir = path.join(process.cwd(), "data");
  if (!process.env.VERCEL) {
    try {
      if (!fs.existsSync(localDir)) {
        fs.mkdirSync(localDir, { recursive: true });
      }
      fs.accessSync(localDir, fs.constants.W_OK);
      return path.join(localDir, "auren.db");
    } catch {
      // Fall through to writable temp dir on read-only filesystems
    }
  }
  const tmpDir = path.join(os.tmpdir(), "auren-data");
  if (!fs.existsSync(tmpDir)) {
    fs.mkdirSync(tmpDir, { recursive: true });
  }
  return path.join(tmpDir, "auren.db");
}

let dbInstance: DatabaseSync | null = null;

function initializeSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS properties (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      location TEXT NOT NULL,
      zone TEXT NOT NULL,
      price INTEGER NOT NULL,
      price_formatted TEXT NOT NULL,
      living_area_sqft INTEGER NOT NULL,
      lot_acres REAL NOT NULL,
      bedrooms INTEGER NOT NULL,
      bathrooms REAL NOT NULL,
      terrace_sqft INTEGER NOT NULL,
      pool_length_ft INTEGER NOT NULL,
      orientation TEXT NOT NULL,
      elevation_ft INTEGER NOT NULL,
      status TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0,
      year_built INTEGER NOT NULL,
      architect TEXT NOT NULL,
      energy_rating TEXT NOT NULL,
      estimated_rental_yield_pct REAL NOT NULL,
      hoa_annual INTEGER NOT NULL,
      hero_image TEXT NOT NULL,
      gallery_json TEXT NOT NULL,
      blueprint_summary TEXT NOT NULL,
      floorplan_rooms_json TEXT NOT NULL,
      highlights_json TEXT NOT NULL,
      coordinates_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT 'client',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_key TEXT NOT NULL,
      property_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(owner_key, property_id),
      FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS viewings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      confirmation_code TEXT NOT NULL UNIQUE,
      user_id INTEGER,
      property_id INTEGER NOT NULL,
      guest_name TEXT NOT NULL,
      guest_email TEXT NOT NULL,
      guest_phone TEXT NOT NULL DEFAULT '',
      viewing_type TEXT NOT NULL,
      preferred_date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      guests_count INTEGER NOT NULL DEFAULT 2,
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Confirmed',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
      FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_code TEXT NOT NULL UNIQUE,
      user_id INTEGER,
      property_id INTEGER,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      inquiry_type TEXT NOT NULL,
      budget_range TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      attached_calc_json TEXT,
      status TEXT NOT NULL DEFAULT 'Received',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
      FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL UNIQUE,
      subtitle TEXT NOT NULL,
      event_date TEXT NOT NULL,
      location TEXT NOT NULL,
      capacity INTEGER NOT NULL,
      spots_remaining INTEGER NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      image TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS event_rsvps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      guests INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(event_id, email),
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const countRow = db
    .prepare("SELECT COUNT(*) as count FROM properties")
    .get() as { count: number };

  if (countRow.count === 0) {
    const insertProp = db.prepare(`
      INSERT INTO properties (
        slug, code, name, tagline, location, zone, price, price_formatted,
        living_area_sqft, lot_acres, bedrooms, bathrooms, terrace_sqft,
        pool_length_ft, orientation, elevation_ft, status, featured,
        year_built, architect, energy_rating, estimated_rental_yield_pct,
        hoa_annual, hero_image, gallery_json, blueprint_summary,
        floorplan_rooms_json, highlights_json, coordinates_json
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?
      )
    `);

    for (const p of INITIAL_PROPERTIES) {
      insertProp.run(
        p.slug,
        p.code,
        p.name,
        p.tagline,
        p.location,
        p.zone,
        p.price,
        p.priceFormatted,
        p.livingAreaSqFt,
        p.lotAcres,
        p.bedrooms,
        p.bathrooms,
        p.terraceSqFt,
        p.poolLengthFt,
        p.orientation,
        p.elevationFt,
        p.status,
        p.featured ? 1 : 0,
        p.yearBuilt,
        p.architect,
        p.energyRating,
        p.estimatedRentalYieldPct,
        p.hoaAnnual,
        p.heroImage,
        JSON.stringify(p.gallery),
        p.blueprintSummary,
        JSON.stringify(p.floorplanRooms),
        JSON.stringify(p.highlights),
        JSON.stringify(p.coordinates),
      );
    }

    const insertEvent = db.prepare(`
      INSERT INTO events (
        title, subtitle, event_date, location, capacity, spots_remaining,
        category, description, image
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const ev of INITIAL_EVENTS) {
      insertEvent.run(
        ev.title,
        ev.subtitle,
        ev.eventDate,
        ev.location,
        ev.capacity,
        ev.spotsRemaining,
        ev.category,
        ev.description,
        ev.image,
      );
    }

    // Seed two upcoming sample booked viewing slots on Villa 07 so slot availability displays realistically
    const villa7 = db
      .prepare("SELECT id FROM properties WHERE slug = 'villa-07-horizon'")
      .get() as { id: number } | undefined;

    if (villa7) {
      const tomorrow = new Date(Date.now() + 86400000)
        .toISOString()
        .slice(0, 10);
      db.prepare(
        `INSERT OR IGNORE INTO viewings (
          confirmation_code, property_id, guest_name, guest_email,
          viewing_type, preferred_date, time_slot, guests_count, notes, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        "AUR-704218",
        villa7.id,
        "Private Collector Desk",
        "concierge@aurenresidences.com",
        "On-Site Architectural Tour",
        tomorrow,
        "17:30 CET (Golden Hour)",
        2,
        "Sunset lighting calibration walk.",
        "Confirmed",
      );
    }
  }
}

export function getDb(): DatabaseSync {
  if (dbInstance) {
    return dbInstance;
  }
  const dbPath = resolveDbPath();
  const db = new DatabaseSync(dbPath);
  initializeSchema(db);
  dbInstance = db;
  return db;
}

export function mapPropertyRow(row: Record<string, unknown>): PropertyRecord {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    code: String(row.code),
    name: String(row.name),
    tagline: String(row.tagline),
    location: String(row.location),
    zone: row.zone as PropertyRecord["zone"],
    price: Number(row.price),
    priceFormatted: String(row.price_formatted),
    livingAreaSqFt: Number(row.living_area_sqft),
    lotAcres: Number(row.lot_acres),
    bedrooms: Number(row.bedrooms),
    bathrooms: Number(row.bathrooms),
    terraceSqFt: Number(row.terrace_sqft),
    poolLengthFt: Number(row.pool_length_ft),
    orientation: String(row.orientation),
    elevationFt: Number(row.elevation_ft),
    status: row.status as PropertyRecord["status"],
    featured: Boolean(row.featured),
    yearBuilt: Number(row.year_built),
    architect: String(row.architect),
    energyRating: String(row.energy_rating),
    estimatedRentalYieldPct: Number(row.estimated_rental_yield_pct),
    hoaAnnual: Number(row.hoa_annual),
    heroImage: String(row.hero_image),
    gallery: JSON.parse(String(row.gallery_json)),
    blueprintSummary: String(row.blueprint_summary),
    floorplanRooms: JSON.parse(String(row.floorplan_rooms_json)),
    highlights: JSON.parse(String(row.highlights_json)),
    coordinates: JSON.parse(String(row.coordinates_json)),
  };
}

export function mapEventRow(row: Record<string, unknown>): EventRecord {
  return {
    id: Number(row.id),
    title: String(row.title),
    subtitle: String(row.subtitle),
    eventDate: String(row.event_date),
    location: String(row.location),
    capacity: Number(row.capacity),
    spotsRemaining: Number(row.spots_remaining),
    category: String(row.category),
    description: String(row.description),
    image: String(row.image),
  };
}
