import { getTranslations } from "next-intl/server";

import { catalogPath } from "@/domain/routing/rent-paths";
import type { VehicleSearchQuery } from "@/domain/catalog/types";
import type { AppLocale } from "@/domain/geo/locales";
import { localize, type Market } from "@/domain/geo/markets";
import {
  ListingCard,
  type ListingBadgeType,
} from "@/features/catalog/listing-card";
import {
  isExplicitPremium,
  presentListing,
} from "@/features/catalog/present-listing";
import { searchCatalog } from "@/server/catalog/catalog";
import { getDisplayCurrency } from "@/server/preferences/currency";
import {
  ListingSlider,
  type ListingSliderVariant,
} from "@/components/mian-slider/listing-slider";
import { JsonLd } from "@/server/seo/JsonLd";
import LayoutWrapper from "@/components/layout/LayoutWrapper";
import { itemListJsonLd } from "@/server/seo/metadata";

export async function ListingSection({
  market,
  locale,
  query,
  heading,
  subtitle,
  viewAllHref,
  viewAllLabel,
  allCities = false,
  layout = "slider",
  cardVariant = "vertical",
  sliderVariant = "default",
  showHeader = true,
  autoPlay = false,
  useLayoutWrapper = true,
  containerVariant = "site",
  forceBadge,
  separateFeatured = false,
  includeSchema = false,
}: {
  market: Market;
  locale: AppLocale;
  query: VehicleSearchQuery;
  heading?: string;
  subtitle?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  showPagination?: boolean;
  allCities?: boolean;
  layout?: "slider" | "list" | "grid";
  cardVariant?: "vertical" | "responsive";
  sliderVariant?: ListingSliderVariant;
  showHeader?: boolean;
  autoPlay?: boolean;
  useLayoutWrapper?: boolean;
  containerVariant?: "site" | "landing";
  forceBadge?: ListingBadgeType;
  separateFeatured?: boolean;
  includeSchema?: boolean;
}) {
  const [currency, result, t, bodyT] = await Promise.all([
    getDisplayCurrency(market.currency),
    searchCatalog(query, allCities ? { allCities: true } : undefined),
    getTranslations("Listings"),
    getTranslations("BodyTypes"),
  ]);

  const resolvedHeading = heading ?? t("bestDealsTitle");
  const resolvedSubtitle = subtitle ?? t("bestDealsSubtitle");
  const resolvedViewAllLabel = viewAllLabel ?? t("shopAllDeals");
  const resolvedViewAllHref =
    viewAllHref ?? catalogPath(market.city, { ...query });
  const cityLabel = localize(market.cityNames, locale);

  // Sliders (home page & search top slider) show Premium only
  const effectiveForceBadge: ListingBadgeType | undefined =
    layout === "slider" ? (forceBadge ?? "premium") : forceBadge;

  const sourceItems =
    layout === "slider"
      ? (() => {
          const explicitPremiumItems = result.items.filter((item) =>
            isExplicitPremium(item),
          );
          return explicitPremiumItems.length > 0
            ? explicitPremiumItems
            : result.items;
        })()
      : result.items;

  const cards = sourceItems.map((rawListing) =>
    presentListing(
      rawListing,
      locale,
      currency,
      {
        perDay: t("perDay"),
        perMonth: t("perMonth"),
        premium: t("premium"),
        featured: t.has("featuredBadge") ? t("featuredBadge") : "Featured",
        freeDelivery: t("freeDelivery"),
        minDays: t("minDays", { count: 1 }),
        insuranceIncluded: t("insuranceIncluded"),
        noDeposit: t("noDeposit"),
        call: t("call"),
        whatsapp: t("whatsapp"),
        dailyKm: t("kmLimit", { count: 250 }),
        monthlyKm: t("kmLimit", { count: 3000 }),
        like: t("like"),
        liked: t("liked"),
        specsLine: [
          bodyT(rawListing.bodyType),
          t("seats", { count: rawListing.seats }),
          t(rawListing.transmission),
        ].join(" · "),
        locationLabel: cityLabel,
      },
      effectiveForceBadge,
      separateFeatured,
    ),
  );

  // Filter-sidebar section strictly separates Featured vs Non-Featured (no tag)
  const featuredCards = separateFeatured
    ? cards.filter((c) => c.badge === "featured")
    : [];
  const nonFeaturedCards = separateFeatured
    ? cards.filter((c) => c.badge === "none")
    : cards;

  // Mobile: 1 vertical | Tablet (sm/md): 2 vertical in a row | Laptop/Desktop (lg+): 1 horizontal card per row
  const gridClasses =
    cardVariant === "responsive"
      ? "grid grid-cols-1 gap-[var(--spacing-space-16)] sm:grid-cols-2 lg:grid-cols-1"
      : "grid grid-cols-1 gap-[var(--spacing-space-20)] sm:grid-cols-2 xl:grid-cols-3";

  const content =
    layout === "slider" ? (
      <ListingSlider
        cards={cards}
        heading={resolvedHeading}
        subtitle={resolvedSubtitle}
        viewAllHref={resolvedViewAllHref}
        viewAllLabel={resolvedViewAllLabel}
        emptyTitle={t("emptyTitle")}
        emptyBody={t("emptyBody")}
        variant={sliderVariant}
        showHeader={showHeader}
        autoPlay={autoPlay}
      />
    ) : cards.length === 0 ? (
      <div className="rounded-(--radius-16) border border-dashed border-border-default bg-background-primary px-6 py-12 text-center">
        <h3 className="text-lg font-semibold text-text-primary">
          {t("emptyTitle")}
        </h3>
        <p className="mt-2 text-sm text-text-secondary">{t("emptyBody")}</p>
      </div>
    ) : separateFeatured ? (
      <div className="flex flex-col gap-(--spacing-space-24)">
        {featuredCards.length > 0 ? (
          <div className={gridClasses}>
            {featuredCards.map((card) => (
              <ListingCard
                key={card.id ?? card.href}
                listing={card}
                variant={cardVariant}
              />
            ))}
          </div>
        ) : null}

        {nonFeaturedCards.length > 0 ? (
          <div
            className={`${gridClasses} ${
              featuredCards.length > 0
                ? "border-t border-border-subtle pt-(--spacing-space-24)"
                : ""
            }`}
          >
            {nonFeaturedCards.map((card) => (
              <ListingCard
                key={card.id ?? card.href}
                listing={card}
                variant={cardVariant}
              />
            ))}
          </div>
        ) : null}
      </div>
    ) : (
      <div className={gridClasses}>
        {cards.map((card) => (
          <ListingCard
            key={card.id ?? card.href}
            listing={card}
            variant={cardVariant}
          />
        ))}
      </div>
    );

  const schemaElement =
    includeSchema && sourceItems.length > 0 ? (
      <JsonLd data={itemListJsonLd(sourceItems, locale, resolvedHeading)} />
    ) : null;

  if (!useLayoutWrapper) {
    return (
      <>
        {schemaElement}
        {content}
      </>
    );
  }

  return (
    <LayoutWrapper variant={containerVariant} className="mt-6 md:mt-10">
      {schemaElement}
      {content}
    </LayoutWrapper>
  );
}

export default ListingSection;
