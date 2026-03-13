import { NextResponse } from "next/server";
import { getAnalyticsOverview } from "@/lib/db/analytics";

export const runtime = "nodejs";

export async function GET() {
  try {
    const overview = await getAnalyticsOverview();
    return NextResponse.json({ overview });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load analytics overview." },
      { status: 500 },
    );
  }
}
