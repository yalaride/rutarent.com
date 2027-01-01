"use client";

type ListingEventType =
  | "listing_impression"
  | "listing_click"
  | "listing_detail_view"
  | "listing_conversion_click";

const SESSION_KEY = "rutarent-insight-session";

function uuidV7(): string {
  const timestamp = Date.now().toString(16).padStart(12, "0");
  const random = crypto.getRandomValues(new Uint8Array(10));
  const randA = ((random[0]! << 8) | random[1]!) & 0x0fff;
  random[2] = (random[2]! & 0x3f) | 0x80;
  const randB = Array.from(random.slice(2, 10), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  return `${timestamp.slice(0, 8)}-${timestamp.slice(8)}-7${randA
    .toString(16)
    .padStart(3, "0")}-${randB.slice(0, 4)}-${randB.slice(4)}`;
}

function insightSessionId(): string {
  const existing = sessionStorage.getItem(SESSION_KEY);
  if (existing) return existing;
  const id = uuidV7();
  sessionStorage.setItem(SESSION_KEY, id);
  return id;
}

export function trackListingEvent(
  type: ListingEventType,
  listingId: string,
  details: { surface?: string; position?: number; action?: string } = {},
): void {
  if (typeof window === "undefined") return;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(listingId)) {
    return;
  }
  const event = {
    type,
    listingId,
    sessionId: insightSessionId(),
    occurredAt: new Date().toISOString(),
    surface: details.surface,
    position: details.position,
    action: details.action,
  };
  void fetch("/api/v1/insights/events", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept-Language": document.documentElement.lang || "en",
    },
    body: JSON.stringify({ events: [event] }),
    keepalive: true,
  }).then((response) => {
    if (!response.ok) {
      console.warn("Unable to record listing interaction.", response.status);
    }
  }).catch((error: unknown) => {
    console.warn("Unable to record listing interaction.", error);
  });
}
