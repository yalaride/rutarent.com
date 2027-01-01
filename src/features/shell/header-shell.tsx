"use client";

import { useParams, usePathname, useSearchParams } from "next/navigation";

import LayoutWrapper from "@/components/layout/LayoutWrapper";
import { hasHeaderSearchParams } from "@/features/shell/header-search";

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
  regionSlugs,
  hasSearchFilters = false,
}: {
  children: React.ReactNode;
  regionSlugs?: string[];
  hasSearchFilters?: boolean;
}) {
  const pathname = usePathname() ?? "/";
  const params = useParams();
  const locale = typeof params?.locale === "string" ? params.locale : "";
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
  const useLandingContainer =
    (isLandingPage || isRegionLandingPage) && !hasSearchFilters;

  return (
    <header
      data-transparent={isTransparentPage ? "true" : "false"}
      data-hero-tone={isTransparentPage && isDealerPlansPage ? "dark" : "default"}
      className={`site-header group inset-x-0 top-0 z-50 w-full pt-3 md:pt-0 ${
        isTransparentPage ? "absolute" : "relative"
      } ${
        isTransparentPage
          ? "bg-transparent text-white"
          : "bg-background-primary text-text-primary shadow-xs"
      } in-data-[mega-menu-open=true]:bg-background-primary in-data-[mega-menu-open=true]:text-text-primary in-data-[mega-menu-open=true]:shadow-none`}
    >
      <LayoutWrapper variant={useLandingContainer ? "landing" : "site"}>
        {children}
      </LayoutWrapper>
    </header>
  );
}

export function HeaderShellFromUrl({
  children,
  regionSlugs,
}: {
  children: React.ReactNode;
  regionSlugs?: string[];
}) {
  const searchParams = useSearchParams();

  return (
    <HeaderShell
      regionSlugs={regionSlugs}
      hasSearchFilters={hasHeaderSearchParams(searchParams)}
    >
      {children}
    </HeaderShell>
  );
}
