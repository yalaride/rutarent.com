"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { ListingDetailPageLoader } from "@/features/catalog/listing-detail-page-loader";
import {
  hideListingNavLoader,
  isListingNavLoaderActive,
  subscribeListingNavLoader,
} from "@/features/catalog/listing-nav-loader";
import { usePathname } from "@/i18n/navigation";

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function isListingPath(pathname: string | null) {
  return Boolean(pathname?.startsWith("/car/"));
}

/**
 * Global host for listing navigation loader.
 * Lives in the locale layout so it does not unmount during search → listing soft navigation.
 */
export function ListingNavLoaderHost() {
  const pathname = usePathname();
  const isClient = useIsClient();
  const active = useSyncExternalStore(
    subscribeListingNavLoader,
    isListingNavLoaderActive,
    () => false,
  );
  const wasListing = useRef(false);

  // Safety: if the user leaves a listing without finishing, clear the overlay.
  useEffect(() => {
    if (isListingPath(pathname)) {
      wasListing.current = true;
      return;
    }
    if (wasListing.current) {
      wasListing.current = false;
      hideListingNavLoader();
    }
  }, [pathname]);

  if (!isClient || !active) return null;
  return createPortal(<ListingDetailPageLoader />, document.body);
}
