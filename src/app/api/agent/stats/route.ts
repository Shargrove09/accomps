import { NextResponse } from "next/server";
import { getAccomplishmentStats } from "@/lib/data";
import { validateAgentApiKey } from "@/lib/api-auth";
import { jsonError } from "@/lib/api-response";
import { parseApiDate, todayLocal } from "@/lib/analytics-period";

// Mark this route as dynamic to prevent static evaluation during build
export const dynamic = "force-dynamic";

/**
 * Resolve a `timeframe` preset into a start date (end is "now"). Mirrors the
 * timeframe vocabulary used by the Python agent's list_accomplishments_by_date.
 * Returns undefined for "all"/unknown so stats cover all time.
 */
function timeframeToStart(timeframe: string | null): Date | undefined {
  if (!timeframe) return undefined;
  const start = new Date();
  switch (timeframe.toLowerCase()) {
    case "today":
      return new Date(todayLocal().getTime());
    case "week":
      start.setDate(start.getDate() - 7);
      return start;
    case "month":
      start.setMonth(start.getMonth() - 1);
      return start;
    case "year":
      start.setFullYear(start.getFullYear() - 1);
      return start;
    default:
      return undefined;
  }
}

export async function GET(request: Request) {
  const authError = validateAgentApiKey(request);
  if (authError) return authError;

  try {
    const { searchParams } = new URL(request.url);
    const timeframe = searchParams.get("timeframe");
    const startParam = searchParams.get("startDate");
    const endParam = searchParams.get("endDate");

    // Explicit start/end date wins; otherwise fall back to a timeframe preset.
    const startDate = startParam
      ? parseApiDate(startParam)
      : timeframeToStart(timeframe);
    const endDate = endParam ? parseApiDate(endParam, "end") : undefined;
    if (startDate === null || endDate === null) {
      return jsonError(
        "startDate/endDate must be YYYY-MM-DD or an ISO datetime",
        400,
      );
    }

    const stats = await getAccomplishmentStats({ startDate, endDate });

    return NextResponse.json(stats);
  } catch (error) {
    console.error("API Error:", error);
    return jsonError("Failed to compute stats", 500, error);
  }
}
