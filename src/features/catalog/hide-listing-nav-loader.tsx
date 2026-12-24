"use client";

import { useEffect } from "react";

import { hideListingNavLoader } from "@/features/catalog/listing-nav-loader";

export function HideListingNavLoader() {
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        hideListingNavLoader();
      });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return null;
}
