"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { useParams, usePathname, useSearchParams } from "next/navigation";

import LayoutWrapper from "@/components/layout/LayoutWrapper";

const SEARCH_FILTER_KEYS = [
  "q",
  "make",
  "model",
  "bodyType",
  "body",
  "deposit",
  "term",
  "pickup",
  "seats",
  "keyword",
  "order",
  "sort",
  "page",
  "limit",
] as const;

const NON_LANDING_FILTER_TOKENS = [
  "sedan",
  "suv",
  "crossover",
  "hatchback",
  "coupe",
  "convertible",
  "pickup",
  "van",
  "minivan",
  "wagon",
  "sports",
  "luxury",
  "economy",
  "compact",
  "monthly",
  "no-deposit",
  "without-deposit",
  "zero-deposit",
  "airport",
  "seats",
];

const emptySubscribe = () => () => {};

function subscribeToScroll(onStoreChange: () => void) {
  window.addEventListener("scroll", onStoreChange, { passive: true });
  return () => window.removeEventListener("scroll", onStoreChange);
}

function getScrollSnapshot() {
  return window.scrollY > 20;
}

function getServerSnapshot() {
  return false;
}

function SearchFilterWatcher({
  onChange,
}: {
  onChange: (hasFilters: boolean) => void;
}) {
  const searchParams = useSearchParams();
  const hasFilters = SEARCH_FILTER_KEYS.some((key) => {
    const value = searchParams.get(key);
    return value !== null && value !== "";
  });

  useEffect(() => {
    onChange(hasFilters);
  }, [hasFilters, onChange]);

  return null;
}

function normalizePath(pathname: string, locale: string) {
  if (
    locale &&
    (pathname === `/${locale}` || pathname.startsWith(`/${locale}/`))
  ) {
    return pathname.slice(locale.length + 1) || "/";
  }
  return pathname;
}

export function HeaderShell({
  children,
  sticky = false,
  regionSlugs,
}: {
  children: React.ReactNode;
  sticky?: boolean;
  regionSlugs?: string[];
}) {
  const pathname = usePathname() ?? "/";
  const params = useParams();
  const locale = typeof params?.locale === "string" ? params.locale : "";
  const [hasSearchFilters, setHasSearchFilters] = useState(false);

  const handleSearchFilterChange = useCallback((hasFilters: boolean) => {
    setHasSearchFilters(hasFilters);
  }, []);

  const path = normalizePath(pathname, locale);

  const isLandingPage =
    path === "/" ||
    /^\/[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,4})?\/?$/.test(path);

  const isDealerPlansPage = path.includes("/list-your-rental");

  const regionSlug = path.match(
    /^(?:\/[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,4})?)?\/rent-a-car-([^/]+)\/?$/,
  )?.[1];

  const isRegionLandingPage = Boolean(
    regionSlug &&
      (regionSlugs?.length
        ? regionSlugs.includes(regionSlug)
        : !NON_LANDING_FILTER_TOKENS.some((token) =>
            regionSlug.split("-").includes(token),
          )),
  );

  const isTransparentPage =
    (isLandingPage || isRegionLandingPage || isDealerPlansPage) &&
    !hasSearchFilters;

  const shouldWatchScroll = isTransparentPage && sticky;
  const isScrolled = useSyncExternalStore(
    shouldWatchScroll ? subscribeToScroll : emptySubscribe,
    shouldWatchScroll ? getScrollSnapshot : getServerSnapshot,
    getServerSnapshot,
  );

  const isTransparent = isTransparentPage && !isScrolled;
  const positionClass = isTransparentPage
    ? sticky
      ? "fixed"
      : "absolute"
    : sticky
      ? "sticky"
      : "relative";

  return (
    <header
      data-transparent={isTransparent ? "true" : "false"}
      className={`group inset-x-0 top-0 z-50 w-full pt-3 md:pt-0 ${positionClass} ${
        isTransparent
          ? "bg-transparent text-white"
          : "bg-background-primary text-text-primary shadow-xs"
      } in-data-[mega-menu-open=true]:bg-background-primary in-data-[mega-menu-open=true]:text-text-primary in-data-[mega-menu-open=true]:shadow-none`}
    >
      <Suspense fallback={null}>
        <SearchFilterWatcher onChange={handleSearchFilterChange} />
      </Suspense>
      <LayoutWrapper>{children}</LayoutWrapper>
    </header>
  );
}
