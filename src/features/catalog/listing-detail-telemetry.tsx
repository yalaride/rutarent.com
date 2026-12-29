"use client";

import { useEffect } from "react";

import { trackListingEvent } from "@/features/catalog/track-listing-event";

export function ListingDetailTelemetry({ listingId }: { listingId: string }) {
  useEffect(() => {
    trackListingEvent("listing_detail_view", listingId, { surface: "detail" });
  }, [listingId]);

  return null;
}
