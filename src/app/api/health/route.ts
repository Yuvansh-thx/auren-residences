import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const db = getDb();
    const summary = db
      .prepare(
        `SELECT
          COUNT(*) as totalResidences,
          SUM(CASE WHEN status = 'Available' THEN 1 ELSE 0 END) as availableResidences,
          SUM(price) as totalPortfolioValue,
          AVG(living_area_sqft) as avgLivingAreaSqFt
         FROM properties`,
      )
      .get() as {
      totalResidences: number;
      availableResidences: number;
      totalPortfolioValue: number;
      avgLivingAreaSqFt: number;
    };

    const viewingCount = db
      .prepare("SELECT COUNT(*) as count FROM viewings WHERE status != 'Cancelled'")
      .get() as { count: number };

    return NextResponse.json({
      status: "ok",
      database: "sqlite",
      summary: {
        totalResidences: Number(summary.totalResidences),
        availableResidences: Number(summary.availableResidences),
        totalPortfolioValue: Number(summary.totalPortfolioValue),
        avgLivingAreaSqFt: Math.round(Number(summary.avgLivingAreaSqFt)),
        activeViewings: Number(viewingCount.count),
      },
    });
  } catch (err) {
    console.error("Health check error:", err);
    return NextResponse.json(
      { status: "error", message: "Database unavailable" },
      { status: 500 },
    );
  }
}
