import { NextRequest, NextResponse } from "next/server";
import { getDb, mapPropertyRow } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const prompt = String(body?.message || "").trim();
    if (!prompt) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 },
      );
    }

    const q = prompt.toLowerCase();
    const db = getDb();
    const rows = db
      .prepare("SELECT * FROM properties ORDER BY code ASC")
      .all() as Record<string, unknown>[];
    const villas = rows.map(mapPropertyRow);

    // Match explicit villa reference e.g. "villa 07", "villa 7", "horizon"
    const villaMatch = villas.find(
      (v) =>
        q.includes(v.code.toLowerCase()) ||
        q.includes(v.code.toLowerCase().replace(" 0", " ")) ||
        q.includes(v.slug.split("-")[2] || "__none__"),
    );

    if (villaMatch) {
      return NextResponse.json({
        reply: `${villaMatch.name} (${villaMatch.status}) spans ${villaMatch.livingAreaSqFt.toLocaleString()} sq ft on ${villaMatch.lotAcres} acres in ${villaMatch.location}. Listed at ${villaMatch.priceFormatted}, it features ${villaMatch.bedrooms} bedrooms, a ${villaMatch.poolLengthFt}-ft infinity pool, and ${villaMatch.energyRating} engineering.`,
        recommendations: [
          {
            slug: villaMatch.slug,
            code: villaMatch.code,
            name: villaMatch.name,
            priceFormatted: villaMatch.priceFormatted,
            action: "inspect",
          },
        ],
      });
    }

    if (q.includes("book") || q.includes("viewing") || q.includes("visit") || q.includes("tour") || q.includes("helicopter")) {
      return NextResponse.json({
        reply:
          "Our advisory desk arranges private architectural tours, twilight lighting walkthroughs, and direct helicopter arrivals across Cap d'Auren. Golden Hour (17:30 CET) and Midnight Glow (20:30 CET) slots are particularly popular for witnessing the integrated architectural light paths.",
        recommendations: [
          {
            slug: "villa-07-horizon",
            code: "VILLA 07",
            name: "Schedule Private Viewing",
            priceFormatted: "17:30 / 20:30 CET",
            action: "book",
          },
        ],
      });
    }

    if (q.includes("mortgage") || q.includes("yield") || q.includes("invest") || q.includes("finance") || q.includes("price") || q.includes("budget")) {
      const available = villas
        .filter((v) => v.status === "Available")
        .sort((a, b) => a.price - b.price);
      const lowest = available[0];
      const highest = available[available.length - 1];
      return NextResponse.json({
        reply: `Available residences currently range from ${lowest.code} (${lowest.priceFormatted}) to ${highest.code} (${highest.priceFormatted}), with projected seasonal charter yields between 5.1% and 6.1%. You can model multi-currency financing directly in our Acquisition & Yield Suite below.`,
        recommendations: available.slice(0, 3).map((v) => ({
          slug: v.slug,
          code: v.code,
          name: v.name,
          priceFormatted: v.priceFormatted,
          action: "calculator",
        })),
      });
    }

    if (q.includes("material") || q.includes("travertine") || q.includes("glass") || q.includes("solar") || q.includes("energy")) {
      return NextResponse.json({
        reply:
          "Every Auren residence is sculpted from honed Roman Navona travertine, motorized Swiss Sky-Frame acoustic glass (NC-18 rated), marine-grade brushed bronze, and Net-Zero geothermal + solar roof arrays.",
        recommendations: [
          {
            slug: "villa-07-horizon",
            code: "VILLA 07",
            name: "Inspect 3D Cutaway & Specs",
            priceFormatted: "LEED Platinum",
            action: "inspect",
          },
        ],
      });
    }

    if (q.includes("6 bed") || q.includes("six") || q.includes("largest") || q.includes("biggest")) {
      const large = villas.filter((v) => v.bedrooms >= 6);
      return NextResponse.json({
        reply: `We offer ${large.length} flagship 6-bedroom headland estates: ${large.map((v) => `${v.code} (${v.livingAreaSqFt.toLocaleString()} sq ft, ${v.priceFormatted})`).join(" and ")}.`,
        recommendations: large.map((v) => ({
          slug: v.slug,
          code: v.code,
          name: v.name,
          priceFormatted: v.priceFormatted,
          action: "inspect",
        })),
      });
    }

    const featured = villas.filter((v) => v.status === "Available").slice(0, 3);
    return NextResponse.json({
      reply: `Welcome to Auren Residences. There are currently ${villas.filter((v) => v.status === "Available").length} available cliffside sanctuaries (led by Villa 07 — Horizon Monolith at $14.8M). Ask me about specific villas, 3D floorplans, private helicopter tours, or investment yields.`,
      recommendations: featured.map((v) => ({
        slug: v.slug,
        code: v.code,
        name: v.name,
        priceFormatted: v.priceFormatted,
        action: "inspect",
      })),
    });
  } catch (err) {
    console.error("POST /api/concierge error:", err);
    return NextResponse.json(
      { error: "Concierge desk temporarily unavailable" },
      { status: 500 },
    );
  }
}
