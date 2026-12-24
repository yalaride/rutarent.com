"use client";

import { useSyncExternalStore } from "react";

import { ListingDetailPageLoader } from "@/features/catalog/listing-detail-page-loader";
import {
  isListingNavLoaderActive,
  subscribeListingNavLoader,
} from "@/features/catalog/listing-nav-loader";

export function ListingRouteFallback() {
  const overlayActive = useSyncExternalStore(
    subscribeListingNavLoader,
    isListingNavLoaderActive,
    () => false,
  );

  // Global nav host already covers the viewport — avoid a second skeleton remount.
  if (overlayActive) {
    return <div className="min-h-dvh bg-background" aria-hidden />;
  }

  return <ListingDetailPageLoader />;
}
