import { getTranslations } from "next-intl/server";

import { DEFAULT_LOCALE, isLocale } from "@/domain/geo/locales";
import { getMarket, localize } from "@/domain/geo/markets";
import { presentListing } from "@/features/catalog/present-listing";
import { getListingsByIds } from "@/server/catalog/listings-by-id";
import { jsonOk, runRoute } from "@/server/http/envelope";
import { getDisplayCurrency } from "@/server/preferences/currency";
import { getPreferredMarket } from "@/server/preferences/market";

export async function GET(request: Request) {
  return runRoute(async () => {
    const url = new URL(request.url);
    const localeValue = url.searchParams.get("locale") ?? "";
    const locale = isLocale(localeValue) ? localeValue : DEFAULT_LOCALE;
    const ids = (url.searchParams.get("ids") ?? "")
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);

    const [listings, market, t, bodyT] = await Promise.all([
      getListingsByIds(ids),
      getPreferredMarket(),
      getTranslations({ locale, namespace: "Listings" }),
      getTranslations({ locale, namespace: "BodyTypes" }),
    ]);

    const fallbackCurrency = market?.currency ?? listings[0]?.currency ?? "AED";
    const currency = await getDisplayCurrency(fallbackCurrency);
    const byId = new Map(listings.map((listing) => [listing.id, listing]));

    const cards = ids.flatMap((id) => {
      const listing = byId.get(id);
      if (!listing) return [];
      const listingMarket = getMarket(listing.country, listing.city);
      return [
        presentListing(listing, locale, currency, {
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
            bodyT(listing.bodyType),
            t("seats", { count: listing.seats }),
            t(listing.transmission),
          ].join(" · "),
          locationLabel: listingMarket
            ? localize(listingMarket.cityNames, locale)
            : listing.city,
        }),
      ];
    });

    return jsonOk({ items: cards });
  });
}
