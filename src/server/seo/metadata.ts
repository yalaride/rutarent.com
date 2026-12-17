import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import type { AppLocale } from "@/domain/geo/locales";
import { LOCALES, OPEN_GRAPH_LOCALES } from "@/domain/geo/locales";
import { localize, type Market } from "@/domain/geo/markets";
import { makeBySlug } from "@/domain/catalog/directory";
import type { VehicleListing } from "@/domain/catalog/types";
import { formatMoney } from "@/domain/currency/format";
import {
  catalogPath,
  listingPath,
  type LandingId,
  type RentView,
} from "@/domain/routing/rent-paths";
import { DEFAULT_LOCALE } from "@/domain/geo/locales";
import { SITE_ORG } from "@/lib/config/site";
import { serverEnv } from "@/lib/config/env";
import { clean } from "@/lib/schema-utils";
import { absoluteUrl, siteOrigin } from "@/server/seo/origins";

const languageDisplay = new Intl.DisplayNames(["en"], { type: "language" });

const REGION: Record<string, string> = {
  ae: "AE",
  sa: "SA",
  ma: "MA",
  es: "ES",
  fr: "FR",
  pt: "PT",
  gb: "GB",
  us: "US",
};

function localePath(locale: AppLocale, path: string): string {
  return locale === DEFAULT_LOCALE ? path : `/${locale}${path}`;
}

function localizedUrl(locale: AppLocale, path: string): string {
  return absoluteUrl(localePath(locale, path));
}

function languageAlternates(
  country: string,
  path: string,
): Record<string, string> {
  const region = REGION[country] ?? country.toUpperCase();
  const languages: Record<string, string> = {
    "x-default": localizedUrl(DEFAULT_LOCALE, path),
  };

  for (const locale of LOCALES) {
    const url = localizedUrl(locale, path);
    languages[locale] = url;
    languages[`${locale}-${region}`] = url;
  }

  return languages;
}

function titled(value: string): string {
  return `${value} · RutaRent`;
}

function robotsFor(): Metadata["robots"] {
  return { index: false, follow: false };
}

function landingLabel(
  landing: LandingId,
  search: (key: string) => string,
  bodies: (key: string) => string,
): string {
  switch (landing) {
    case "economy":
    case "sedan":
    case "suv":
    case "luxury":
    case "sports":
    case "van":
    case "convertible":
      return bodies(landing);
    case "no-deposit":
      return search("famous.noDeposit");
    case "monthly":
      return search("famous.monthly");
    case "seven-seater":
      return search("famous.sevenSeater");
    case "airport":
      return search("famous.airport");
  }
}

export async function buildRentMetadata(input: {
  locale: AppLocale;
  view: RentView;
  path: string;
  indexable: boolean;
  listing?: VehicleListing;
}): Promise<Metadata> {
  const { market } = input.view;
  const city =
    input.view.kind === "country"
      ? localize(market.countryNames, input.locale)
      : localize(market.cityNames, input.locale);
  const meta = await getTranslations({
    locale: input.locale,
    namespace: "Meta",
  });
  const search = await getTranslations({
    locale: input.locale,
    namespace: "Search",
  });
  const bodies = await getTranslations({
    locale: input.locale,
    namespace: "BodyTypes",
  });
  const listings = await getTranslations({
    locale: input.locale,
    namespace: "Listings",
  });
  let title = meta("marketTitle", { city });
  let description = meta("marketDescription", { city });

  if (input.view.kind === "make") {
    const makeName = makeBySlug(input.view.make)?.name ?? input.view.make;
    title = meta("makeTitle", { make: makeName, city });
    description = meta("makeDescription", { make: makeName, city });
  }

  if (input.view.kind === "model") {
    const makeName = makeBySlug(input.view.make)?.name ?? input.view.make;
    const modelName = input.view.model.replaceAll("-", " ");
    title = meta("modelTitle", { make: makeName, model: modelName, city });
    description = meta("modelDescription", {
      make: makeName,
      model: modelName,
      city,
    });
  }

  if (input.view.kind === "landing") {
    const filter = landingLabel(input.view.landing, search, bodies);
    title = meta("filteredTitle", { filter, city });
    description = meta("filteredDescription", { filter, city });
  }
  if (input.listing) {
    const name = [input.listing.make, input.listing.model, input.listing.year]
      .filter(Boolean)
      .join(" ");
    title =
      input.listing.seo?.title?.[input.locale] ??
      meta("listingTitle", {
        name,
        city,
        price: formatMoney(
          input.listing.dailyPriceMinor,
          input.listing.currency,
          input.locale,
        ),
        supplier: input.listing.supplier.trim(),
      });
    description =
      input.listing.seo?.description?.[input.locale] ??
      meta("listingDescription", {
        vehicle: [input.listing.year, input.listing.make, input.listing.model]
          .filter(Boolean)
          .join(" "),
        city,
        country: localize(market.countryNames, input.locale),
        supplier: input.listing.supplier.trim(),
        seats: listings("seats", { count: input.listing.seats }),
        gearbox: listings(input.listing.transmission),
        daily: formatMoney(
          input.listing.dailyPriceMinor,
          input.listing.currency,
          input.locale,
        ),
        weekly: formatMoney(
          input.listing.dailyPriceMinor * 7,
          input.listing.currency,
          input.locale,
        ),
        monthly: formatMoney(
          input.listing.monthlyPriceMinor ?? input.listing.dailyPriceMinor * 22,
          input.listing.currency,
          input.locale,
        ),
      });
  }

  const canonical = absoluteUrl(localePath(input.locale, input.path));
  const ogImage = serverEnv.NEXT_PUBLIC_OG_IMAGE;
  const pageTitle = input.listing ? title : titled(title);

  return {
    title: { absolute: pageTitle },
    description,
    alternates: {
      canonical,
      languages: languageAlternates(market.country, input.path),
    },
    robots: robotsFor(),
    openGraph: {
      type: input.listing ? "article" : "website",
      url: canonical,
      title: pageTitle,
      description,
      siteName: "RutaRent",
      locale: OPEN_GRAPH_LOCALES[input.locale],
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export function rootVerification(): Metadata["verification"] {
  return {
    google: serverEnv.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    other: serverEnv.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { "msvalidate.01": serverEnv.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : undefined,
  };
}

export function organizationJsonLd(options?: {
  telephone?: string;
  email?: string;
}) {
  const origin = siteOrigin();
  const telephone = options?.telephone?.trim() || SITE_ORG.telephone;
  const email = options?.email?.trim() || SITE_ORG.email;
  const availableLanguage = LOCALES.map(
    (code) => languageDisplay.of(code) ?? code,
  );

  return clean({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_ORG.name,
    url: origin,
    /* logo: absoluteUrl(SITE_ORG.logoPath),*/
    telephone,
    email,

    parentOrganization: {
      "@type": "Organization",
      ...SITE_ORG.parentOrganization,
    },
    sameAs: Object.values(SITE_ORG.sameAs),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      telephone,
      email,
      availableLanguage,
    },
  });
}

export function websiteJsonLd(market: Market, locale: AppLocale) {
  const searchUrl = localizedUrl(locale, catalogPath(market.city));
  return clean({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_ORG.name,
    url: localizedUrl(locale, "/"),
    inLanguage: locale,
    potentialAction: {
      "@type": "SearchAction",
      target: `${searchUrl}?keyword={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  });
}

export function breadcrumbJsonLd(
  locale: AppLocale,
  items: Array<{ name: string; path?: string }>,
) {
  if (!items.length) return null;
  return clean({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path ? localizedUrl(locale, item.path) : undefined,
    })),
  });
}

export function itemListJsonLd(
  items: VehicleListing[],
  locale: AppLocale,
  listName: string,
) {
  if (!items.length) return null;
  return clean({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: listName,
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => {
      const rawImages = (item as VehicleListing & { images?: unknown }).images;
      const image =
        Array.isArray(rawImages) && typeof rawImages[0] === "string"
          ? rawImages[0].trim()
          : "";
      const firstImage =
        image.length > 0
          ? /^https?:\/\//i.test(image)
            ? image
            : absoluteUrl(image.startsWith("/") ? image : `/${image}`)
          : undefined;

      return {
        "@type": "ListItem",
        position: idx + 1,
        url: localizedUrl(
          locale,
          listingPath({
            city: item.city,
            make: item.make,
            model: item.model,
            id: item.id,
          }),
        ),
        name: [item.make, item.model, item.year].filter(Boolean).join(" "),
        image: firstImage,
      };
    }),
  });
}

export function faqJsonLd(
  faqs: Array<{ question: string; answer: string }>,
  locale?: AppLocale,
) {
  const mainEntity = faqs
    .filter((faq) => faq.question?.trim() && faq.answer?.trim())
    .map((faq) => ({
      "@type": "Question",
      name: faq.question.trim(),
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer.trim(),
      },
    }));

  if (!mainEntity.length) return null;
  return clean({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale,
    mainEntity,
  });
}

export function vehicleJsonLd(
  listing: VehicleListing & { fuelType?: string; images?: unknown },
  locale: AppLocale,
  path: string,
  display?: { priceMinor: number; currency: string },
) {
  const pageUrl = localizedUrl(locale, path);
  const effectiveMinor = display?.priceMinor ?? listing.dailyPriceMinor;
  const effectiveCurrency = display?.currency ?? listing.currency;
  const hasPrice =
    typeof effectiveMinor === "number" &&
    effectiveMinor > 0 &&
    Boolean(effectiveCurrency);
  const price = hasPrice ? (effectiveMinor / 100).toFixed(2) : undefined;
  const realImages = Array.isArray(listing.images)
    ? listing.images
        .filter(
          (image): image is string =>
            typeof image === "string" && image.trim().length > 0,
        )
        .map((image) => {
          const trimmedImage = image.trim();
          return /^https?:\/\//i.test(trimmedImage)
            ? trimmedImage
            : absoluteUrl(
                trimmedImage.startsWith("/")
                  ? trimmedImage
                  : `/${trimmedImage}`,
              );
        })
    : undefined;

  return clean({
    "@context": "https://schema.org",
    "@type": "Car",
    name: [listing.make, listing.model, listing.year].filter(Boolean).join(" "),
    brand: listing.make ? { "@type": "Brand", name: listing.make } : undefined,
    model: listing.model,
    vehicleModelDate: listing.year ? String(listing.year) : undefined,
    bodyType: listing.bodyType,
    vehicleSeatingCapacity: listing.seats || undefined,
    vehicleTransmission: listing.transmission,
    fuelType: listing.fuelType,
    image: realImages,
    url: pageUrl,
    offers: hasPrice
      ? {
          "@type": "Offer",
          priceCurrency: effectiveCurrency,
          price,
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price,
            priceCurrency: effectiveCurrency,
            unitCode: "DAY",
            unitText: "per day",
          },
          availability: "https://schema.org/InStock",
          url: pageUrl,
          seller: listing.supplier?.trim()
            ? { "@type": "AutoRental", name: listing.supplier.trim() }
            : undefined,
        }
      : undefined,
  });
}
