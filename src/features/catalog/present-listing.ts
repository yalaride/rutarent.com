import "server-only";

import { listingPath } from "@/domain/routing/rent-paths";
import { slugify } from "@/lib/slugify";
import type { VehicleListing } from "@/domain/catalog/types";
import { convertMinor, formatMoney } from "@/domain/currency/format";
import type { AppLocale } from "@/domain/geo/locales";
import type { Market } from "@/domain/geo/markets";
import type {
  ListingBadgeType,
  ListingCardModel,
} from "@/features/catalog/listing-card";

type ListingWithExtras = VehicleListing & {
  images?: unknown;
  supplierPhone?: string;
  supplierWhatsapp?: string;
  supplierLogo?: string | null;
  supplierSlug?: string;
  isPremium?: boolean;
  premium?: boolean;
  tier?: "premium" | "featured" | "standard";
};

export function isExplicitPremium(listing: VehicleListing): boolean {
  const extra = listing as ListingWithExtras;
  return (
    extra.tier === "premium" ||
    Boolean(extra.isPremium) ||
    Boolean(extra.premium)
  );
}

export function presentListing(
  listing: VehicleListing,
  locale: AppLocale,
  displayCurrency: Market["currency"],
  labels: {
    perDay: string;
    perMonth: string;
    premium: string;
    featured: string;
    freeDelivery: string;
    minDays: string;
    insuranceIncluded: string;
    noDeposit: string;
    call: string;
    whatsapp: string;
    dailyKm: string;
    monthlyKm: string;
    like: string;
    liked: string;
    specsLine: string;
    locationLabel: string;
  },
  forceBadge?: ListingBadgeType,
  onlyFeaturedOrNone = false,
): ListingCardModel {
  const dailyMinor = convertMinor(
    listing.dailyPriceMinor,
    listing.currency,
    displayCurrency,
  );
  const monthlyMinor =
    listing.monthlyPriceMinor == null
      ? null
      : convertMinor(
          listing.monthlyPriceMinor,
          listing.currency,
          displayCurrency,
        );

  const dailyOriginalMinor = Math.round(dailyMinor * 1.35);
  const monthlyOriginalMinor = monthlyMinor
    ? Math.round(monthlyMinor * 1.35)
    : null;

  const listingWithExtras = listing as ListingWithExtras;

  const resolvedBadge: ListingBadgeType =
    forceBadge ??
    (onlyFeaturedOrNone
      ? listingWithExtras.tier === "featured" || listing.featured
        ? "featured"
        : "none"
      : isExplicitPremium(listing)
        ? "premium"
        : listingWithExtras.tier === "featured" || listing.featured
          ? "featured"
          : "none");

  const features = [
    ...(!listing.depositRequired ? [labels.noDeposit] : []),
    labels.freeDelivery,
    labels.minDays,
    labels.insuranceIncluded,
  ].slice(0, 4);

  return {
    id: listing.id,
    href: listingPath({
      city: listing.city,
      make: listing.make,
      model: listing.model,
      id: listing.id,
    }),
    title: `${listing.make} ${listing.model}`.trim(),
    specsLine: labels.specsLine,
    locationLabel: labels.locationLabel,
    images:
      Array.isArray(listingWithExtras.images) &&
      listingWithExtras.images.length > 0
        ? listingWithExtras.images.filter(
            (image): image is string => typeof image === "string",
          )
        : ["/landing-page/hero.png"],

    badge: resolvedBadge,
    isPremium: resolvedBadge === "premium",
    premiumLabel: labels.premium,
    featuredLabel: labels.featured,

    dailyDiscount: "-26%",
    dailyOriginalPrice: formatMoney(
      dailyOriginalMinor,
      displayCurrency,
      locale,
    ),
    dailyPrice: formatMoney(dailyMinor, displayCurrency, locale),
    dailyKm: labels.dailyKm,
    perDayLabel: labels.perDay,

    monthlyDiscount: "-26%",
    monthlyOriginalPrice: monthlyOriginalMinor
      ? formatMoney(monthlyOriginalMinor, displayCurrency, locale)
      : null,
    monthlyPrice: monthlyMinor
      ? formatMoney(monthlyMinor, displayCurrency, locale)
      : null,
    monthlyKm: labels.monthlyKm,
    perMonthLabel: labels.perMonth,

    features,

    phoneHref: listingWithExtras.supplierPhone
      ? `tel:${listingWithExtras.supplierPhone}`
      : null,
    whatsappHref: listingWithExtras.supplierWhatsapp
      ? `https://wa.me/${listingWithExtras.supplierWhatsapp}`
      : null,
    dealerName: listing.supplier,
    dealerLogoUrl: listingWithExtras.supplierLogo ?? null,
    dealerHref: `/company/${listing.city}/${listingWithExtras.supplierSlug?.trim() || slugify(listing.supplier)}`,

    callLabel: labels.call,
    whatsappLabel: labels.whatsapp,
    likeLabel: labels.like,
    likedLabel: labels.liked,
  };
}
