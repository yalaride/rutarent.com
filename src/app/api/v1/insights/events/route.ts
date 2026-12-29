import { NextResponse } from "next/server";

import { apiRequest } from "@/server/http/client";
import { jsonError, runRoute } from "@/server/http/envelope";

export async function POST(request: Request) {
  return runRoute(async () => {
    const body = await request.json().catch(() => null);
    if (
      !body ||
      typeof body !== "object" ||
      !("events" in body) ||
      !Array.isArray(body.events) ||
      body.events.length === 0 ||
      body.events.length > 100
    ) {
      return jsonError(400, "VALIDATION_ERROR", "At least one valid insight event is required.");
    }

    await apiRequest("/api/v1/insights/public/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return new NextResponse(null, { status: 204 });
  });
}
