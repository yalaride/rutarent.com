"use client";

import { useLayoutEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { ListingDetailSkeleton } from "@/features/catalog/listing-detail-skeleton";

function readSiteHeaderHeight(): number {
  if (typeof document === "undefined") return 80;
  const header = document.querySelector(".site-header");
  if (!(header instanceof HTMLElement)) return 80;
  return Math.max(0, Math.round(header.getBoundingClientRect().height));
}

/**
 * Listing skeleton overlay. Sits below the real site header so the navbar stays visible.
 * Used for route loading and the results → listing nav overlay.
 */
export function ListingDetailPageLoader() {
  const t = useTranslations("Listings");
  const [headerOffset, setHeaderOffset] = useState(80);

  useLayoutEffect(() => {
    const sync = () => setHeaderOffset(readSiteHeaderHeight());
    sync();
    window.addEventListener("resize", sync);
    const header = document.querySelector(".site-header");
    const observer =
      header && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(sync)
        : null;
    if (header && observer) observer.observe(header);
    return () => {
      window.removeEventListener("resize", sync);
      observer?.disconnect();
    };
  }, []);

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 overflow-y-auto bg-background"
      style={{ top: headerOffset }}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={t("loadingListing")}
    >
      <ListingDetailSkeleton />
      <span className="sr-only">{t("loadingListing")}</span>
    </div>
  );
}
