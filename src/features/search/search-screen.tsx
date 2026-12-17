import { getTranslations } from "next-intl/server";

import { JsonLd } from "@/server/seo/JsonLd";
import { makeBySlug } from "@/domain/catalog/directory";
import { catalogPath } from "@/domain/routing/rent-paths";
import type { VehicleSearchQuery } from "@/domain/catalog/params";
import type { AppLocale } from "@/domain/geo/locales";
import { localize, type Market } from "@/domain/geo/markets";
import ListingSection from "@/features/catalog/listing-section";
import { FilterSidebar } from "@/features/search/filter-sidebar";
import { SearchToolbar } from "@/features/search/search-toolbar";
import { listMakes, listModels } from "@/server/catalog/catalog";
import { breadcrumbJsonLd } from "@/server/seo/metadata";
import LayoutWrapper from "@/components/layout/LayoutWrapper";
import LandingFaqSection from "@/components/faqs/Landing-Section-faqs";

export async function SearchScreen({
  market,
  locale,
  query,
}: {
  market: Market;
  locale: AppLocale;
  query: VehicleSearchQuery;
}) {
  const [makes, models, t] = await Promise.all([
    listMakes(market.country, market.city),
    listModels(market.country, market.city),
    getTranslations({ locale, namespace: "Listings" }),
  ]);
  const homeLabel = t.has("home") ? t("home") : "Home";
  const cityName = localize(market.cityNames, locale);
  const makeName = query.make
    ? (makeBySlug(query.make)?.name ?? query.make)
    : undefined;
  const breadcrumbItems = [
    { name: homeLabel, path: "/" },
    ...(makeName
      ? [{ name: cityName, path: catalogPath(market.city) }, { name: makeName }]
      : [{ name: cityName }]),
  ];

  return (
    <div className="min-h-screen bg-background-primary">
      <JsonLd data={breadcrumbJsonLd(locale, breadcrumbItems)} />

      {/* 1. Full-Bleed Dark Search & Filter Bar */}
      <SearchToolbar
        country={market.country}
        city={market.city}
        query={query}
        makes={makes}
        models={models}
        filterDrawerContent={
          <FilterSidebar
            city={market.city}
            query={query}
            makes={makes}
            models={models}
            variant="drawer"
          />
        }
      />

      {/* 2. Top Premium Auto-Slider */}
      <section className="w-full bg-border-subtle">
        <LayoutWrapper className="py-[var(--spacing-space-40)]">
          <ListingSection
            market={market}
            locale={locale}
            query={{
              country: market.country,
              city: market.city,
              locale,
              sort: "recommended",
              page: 1,
              limit: 12,
            }}
            layout="slider"
            sliderVariant="search"
            forceBadge="premium"
            showHeader={false}
            autoPlay
            useLayoutWrapper={false}
          />
        </LayoutWrapper>
      </section>

      {/* 3. Main 2-Column: Filter Sidebar + Responsive Cards (1 mobile / 2 tablet / 1 horizontal desktop) */}
      <LayoutWrapper className="py-8">
        <div className="grid grid-cols-1 gap-[var(--spacing-space-24)] lg:grid-cols-[302px_minmax(0,1fr)] lg:items-start">
          <FilterSidebar
            city={market.city}
            query={query}
            makes={makes}
            models={models}
            hideMobileTrigger
          />

          <div className="min-w-0">
            <ListingSection
              includeSchema
              market={market}
              locale={locale}
              query={query}
              layout="list"
              cardVariant="responsive"
              showHeader={false}
              useLayoutWrapper={false}
            />
          </div>
        </div>
        <LandingFaqSection />
      </LayoutWrapper>
    </div>
  );
}
