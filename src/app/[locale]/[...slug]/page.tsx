import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { makeFromToken } from "@/domain/catalog/directory";
import type { RawSearchParams } from "@/domain/catalog/params";
import { isLocale, LOCALES, type AppLocale } from "@/domain/geo/locales";
import { countryHubPath } from "@/domain/routing/country-paths";
import {
  catalogPath,
  indexableStaticPaths,
  listingPath,
  queryFromView,
  type RentView,
} from "@/domain/routing/rent-paths";
import {
  MarketHomeSkeleton,
  SearchScreenSkeleton,
} from "@/features/catalog/catalog-route-skeleton";
import { ListingDetail } from "@/features/catalog/listing-detail";
import { ListingRouteFallback } from "@/features/catalog/listing-route-fallback";
import { MarketHome } from "@/features/home/market-home";
import { SearchScreen } from "@/features/search/search-screen";
import { hasHeaderSearchFilters } from "@/features/shell/header-search";
import { AppShell } from "@/features/shell/app-shell";
import { redirect } from "@/i18n/navigation";
import { getListingForPath } from "@/server/catalog/catalog";
import {
  isIndexable,
  pathCanonical,
  rentView,
  searchQueryFor,
} from "@/server/rent/resolve-rent";
import { buildRentMetadata } from "@/server/seo/metadata";
import { requestLocale } from "@/server/seo/request-locale";

type PageParams = { locale: string; slug: string[] };

export function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    indexableStaticPaths().map((slug) => ({ locale, slug })),
  );
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<PageParams>;
  searchParams: Promise<RawSearchParams>;
}): Promise<Metadata> {
  const [{ slug }, raw, locale] = await Promise.all([
    params,
    searchParams,
    requestLocale(),
  ]);
  if (!locale) return {};
  const view = rentView(slug);
  if (!view) return {};
  const listing =
    view.kind === "listing"
      ? await getListingForPath({
          country: view.market.country,
          city: view.market.city,
          locale,
          makeToken: view.makeToken,
          modelToken: view.modelToken,
          year: view.year,
          id: typeof raw.id === "string" ? raw.id : undefined,
        })
      : undefined;
  const path =
    view.kind === "listing" && listing
      ? listingPath({
          city: listing.city,
          make: listing.make,
          model: listing.model,
          id: listing.id,
        })
      : view.kind === "country"
        ? countryHubPath(view.market.country)
        : catalogPath(view.market.city, queryFromView(view));

  return buildRentMetadata({
    locale,
    view,
    path,
    indexable: false,
    listing,
  });
}

export default async function RentRoute({
  params,
  searchParams,
}: {
  params: Promise<PageParams>;
  searchParams: Promise<RawSearchParams>;
}) {
  const [{ locale, slug }, raw] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const view = rentView(slug);
  if (!view) notFound();

  const canonical = pathCanonical(slug, raw, locale);
  if (canonical) {
    redirect({ href: canonical, locale });
  }

  const query = searchQueryFor(view, raw, locale);
  const showHome =
    (view.kind === "country" || view.kind === "city") &&
    isIndexable(view, query);
  const contentFallback =
    view.kind === "listing" ? (
      <ListingRouteFallback />
    ) : showHome ? (
      <MarketHomeSkeleton />
    ) : (
      <SearchScreenSkeleton />
    );

  return (
    <AppShell
      locale={locale}
      market={view.market}
      scope={view.kind === "country" ? "country" : "city"}
      hasSearchFilters={
        view.kind === "listing" ? false : hasHeaderSearchFilters(raw)
      }
      contentFallback={contentFallback}
    >
      <RentRouteContent
        locale={locale}
        slug={slug}
        raw={raw}
        view={view}
        query={query}
        showHome={showHome}
      />
    </AppShell>
  );
}

async function RentRouteContent({
  locale,
  slug,
  raw,
  view,
  query,
  showHome,
}: {
  locale: AppLocale;
  slug: string[];
  raw: RawSearchParams;
  view: RentView;
  query: ReturnType<typeof searchQueryFor>;
  showHome: boolean;
}) {
  if (view.kind === "listing") {
    const listing = await getListingForPath({
      country: view.market.country,
      city: view.market.city,
      locale,
      makeToken: view.makeToken,
      modelToken: view.modelToken,
      year: view.year,
      id: typeof raw.id === "string" ? raw.id : undefined,
    });
    if (!listing || !makeFromToken(view.makeToken)) notFound();
    const path = listingPath({
      city: listing.city,
      make: listing.make,
      model: listing.model,
      id: listing.id,
    });
    if (
      path.split("?")[0] !== `/${slug.join("/")}` ||
      raw.id !== listing.id
    ) {
      redirect({ href: path, locale });
    }
    return (
      <ListingDetail market={view.market} locale={locale} listing={listing} />
    );
  }

  return showHome ? (
    <MarketHome
      market={view.market}
      locale={locale}
      scope={view.kind === "country" ? "country" : "city"}
    />
  ) : (
    <SearchScreen market={view.market} locale={locale} query={query} />
  );
}
