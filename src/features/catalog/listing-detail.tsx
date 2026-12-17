import { Suspense } from "react";
import Image from "next/image";
import { Clock, MapPin } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { DealerOpeningHours } from "@/components/car-detail/dealer-opening-hours";
import { ListingContactActions } from "@/components/contact-button/ListingContactActions";
import { ListingDealerDrawer } from "@/components/car-detail/ListingDealerDrawer";
import { ListingDesktopGallery } from "@/components/car-detail/ListingDesktopGallery";
import { ListingDocumentsCard } from "@/components/car-detail/ListingDocumentsCard";
import {
  ListingFeaturesCard,
  type FeatureCategoryData,
} from "@/components/car-detail/ListingFeaturesCard";
import { ListingMobileGallery } from "@/components/car-detail/ListingMobileGallery";
import {
  ListingPricingCard,
  type PricingPeriodData,
} from "@/components/car-detail/ListingPricingCard";
import {
  ListingRentalTerms,
  type RentalTermItem,
} from "@/components/car-detail/ListingRentalTerms";
import { JsonLd } from "@/server/seo/JsonLd";
import LandingFaqSection from "@/components/faqs/Landing-Section-faqs";

import {
  ChevronRightIcon,
  HeartIcon,
  ShareIcon,
  ShieldIcon,
} from "@/components/icons";
import LayoutWrapper from "@/components/layout/LayoutWrapper";
import { Button } from "@/components/ui/button";
import type { VehicleListing } from "@/domain/catalog/types";
import { convertMinor, formatMoney } from "@/domain/currency/format";
import type { AppLocale } from "@/domain/geo/locales";
import { localize, type Market } from "@/domain/geo/markets";
import { catalogPath, listingPath } from "@/domain/routing/rent-paths";
import { ListingSection } from "@/features/catalog/listing-section";
import { ListingSkeleton } from "@/features/catalog/listing-skeleton";
import { Link } from "@/i18n/navigation";
import { slugify } from "@/lib/slugify";
import { getDisplayCurrency } from "@/server/preferences/currency";
import { breadcrumbJsonLd, vehicleJsonLd } from "@/server/seo/metadata";

const FALLBACK_IMAGES = [
  "/blog/blog1.jpg",
  "/blog/blog2.jpg",
  "/blog/blog3.jpg",
  "/car-image/image-1.jpg",
  "/car-image/image-2.jpg",
  "/car-image/image-3.jpg",
] as const;

const normalizeImageSrc = (src: string) => {
  const trimmed = src.trim();
  if (!trimmed) return "";
  return trimmed.startsWith("/") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
    ? trimmed
    : `/${trimmed}`;
};

type ListingWithDetails = VehicleListing & {
  year?: number;
  trim?: string;
  locationLabel?: string;
  updatedAtLabel?: string;
  originalDailyPriceMinor?: number;
  weeklyPriceMinor?: number;
  originalWeeklyPriceMinor?: number;
  originalMonthlyPriceMinor?: number;
  includedMileageKm?: number;
  dailyMileageKm?: number;
  weeklyMileageKm?: number;
  monthlyMileageKm?: number;
  additionalMileageMinor?: number;
  additionalMileageDailyMinor?: number;
  additionalMileageWeeklyMinor?: number;
  additionalMileageMonthlyMinor?: number;
  chauffeurDailyMinor?: number;
  chauffeurWeeklyMinor?: number;
  chauffeurMonthlyMinor?: number;
  chauffeurTooltipText?: string;
  minDays?: number;
  insuranceIncluded?: boolean;
  mileagePolicyText?: string;
  fuelPolicyText?: string;
  depositPolicyText?: string;
  rentalPolicyText?: string;
  mileageLabel?: string;
  mpgLabel?: string;
  fuelType?: string;
  engine?: string;
  horsepower?: string;
  exteriorColor?: string;
  interiorColor?: string;
  features?: {
    comfort?: string[];
    technology?: string[];
    safety?: string[];
    appearance?: string[];
  };
  supplierSlug?: string;
  supplierLogo?: string;
  supplierPhone?: string;
  supplierWhatsapp?: string;
  mapPreviewImage?: string;
  carFleet?: string[];
  listedIn?: string[];
  paymentModes?: string[];
  closesAtLabel?: string;
  openingHours?: Array<{ dayIndex: number; hours: string }>;
};

export async function ListingDetail({
  market,
  locale,
  listing,
}: {
  market: Market;
  locale: AppLocale;
  listing: VehicleListing;
}) {
  const [t, body, currency, pm] = await Promise.all([
    getTranslations("Listings"),
    getTranslations("BodyTypes"),
    getDisplayCurrency(market.currency),
    getTranslations("paymentModes"),
  ]);

  const tf = (key: string, fallback: string) =>
    t.has(key) ? t(key) : fallback;

  const details = listing as ListingWithDetails;

  const homeLabel = tf("home", "Home");
  const breadcrumbLabel = tf("breadcrumb", "Breadcrumb");
  const premiumLabel = tf("premium", "Premium");
  const shareLabel = tf("share", "Share");
  const saveLabel = tf("save", "Save");
  const prevImageLabel = tf("prevImage", "Previous image");
  const nextImageLabel = tf("nextImage", "Next image");
  const showMoreImagesLabel = tf("showMoreImages", "Show more");
  const pricingTitle = tf("pricingTitle", "Pricing");
  const overviewTitle = tf("overviewTitle", "Overview");
  const featuresTitle = tf("featuresTitle", "Features");
  const viewAllFeaturesLabel = tf("viewAllFeatures", "View all features");
  const showLessFeaturesLabel = tf("showLess", "Show less");

  const dayUnit = tf("dayUnit", "day");
  const weekUnit = tf("weekUnit", "week");
  const monthUnit = tf("monthUnit", "mon");
  const kmUnit = tf("kmUnit", "km");

  const cityName = localize(market.cityNames, locale);
  const fullTitle = [listing.make, listing.model, details.year, details.trim]
    .filter(Boolean)
    .join(" ");
  const vehicleTitle = [listing.make, listing.model, details.year]
    .filter(Boolean)
    .join(" ");
  const supplierName = listing.supplier?.trim();
  const baseHeading = `${vehicleTitle} ${tf("rentInTitle", "for Rent in")} ${cityName}`;
  const headingTitle = supplierName
    ? `${baseHeading} - ${supplierName}`
    : baseHeading;

  const formatConverted = (amountMinor: number) =>
    formatMoney(
      convertMinor(amountMinor, listing.currency, currency),
      currency,
      locale,
    );

  // Current & original prices (matches ListingSection 1.35x markup when API has no originalPrice)
  const dailyConvertedMinor = convertMinor(
    listing.dailyPriceMinor,
    listing.currency,
    currency,
  );
  const weeklySourceMinor =
    details.weeklyPriceMinor ?? listing.dailyPriceMinor * 7;
  const weeklyConvertedMinor = convertMinor(
    weeklySourceMinor,
    listing.currency,
    currency,
  );
  const monthlySourceMinor =
    listing.monthlyPriceMinor ?? listing.dailyPriceMinor * 22;
  const monthlyConvertedMinor = convertMinor(
    monthlySourceMinor,
    listing.currency,
    currency,
  );

  const daily = formatMoney(dailyConvertedMinor, currency, locale);
  const weekly = formatMoney(weeklyConvertedMinor, currency, locale);
  const monthly = formatMoney(monthlyConvertedMinor, currency, locale);

  const hasExplicitOriginalDaily =
    typeof details.originalDailyPriceMinor === "number" &&
    details.originalDailyPriceMinor > listing.dailyPriceMinor;

  const originalDailyConvertedMinor = hasExplicitOriginalDaily
    ? convertMinor(
        details.originalDailyPriceMinor as number,
        listing.currency,
        currency,
      )
    : Math.round(dailyConvertedMinor * 1.35);

  const originalWeeklyConvertedMinor =
    typeof details.originalWeeklyPriceMinor === "number" &&
    details.originalWeeklyPriceMinor > weeklySourceMinor
      ? convertMinor(
          details.originalWeeklyPriceMinor,
          listing.currency,
          currency,
        )
      : hasExplicitOriginalDaily
        ? originalDailyConvertedMinor * 7
        : Math.round(weeklyConvertedMinor * 1.35);

  const originalMonthlyConvertedMinor =
    typeof details.originalMonthlyPriceMinor === "number" &&
    details.originalMonthlyPriceMinor > monthlySourceMinor
      ? convertMinor(
          details.originalMonthlyPriceMinor,
          listing.currency,
          currency,
        )
      : hasExplicitOriginalDaily
        ? originalDailyConvertedMinor * 22
        : Math.round(monthlyConvertedMinor * 1.35);

  const originalDaily = formatMoney(
    originalDailyConvertedMinor,
    currency,
    locale,
  );
  const originalWeekly = formatMoney(
    originalWeeklyConvertedMinor,
    currency,
    locale,
  );
  const originalMonthly = formatMoney(
    originalMonthlyConvertedMinor,
    currency,
    locale,
  );

  // Per-period mileage limits (API values or calculated fallbacks)
  const dailyMileageKm =
    details.dailyMileageKm ?? details.includedMileageKm ?? 250;
  const weeklyMileageKm = details.weeklyMileageKm ?? dailyMileageKm * 7;
  const monthlyMileageKm = details.monthlyMileageKm ?? dailyMileageKm * 22;

  const formatKm = (count: number) =>
    t.has("kmValue") ? t("kmValue", { count }) : `${count} ${kmUnit}`;

  // Per-period additional mileage charges (API values or fallback)
  const additionalMileageDailyMinor =
    details.additionalMileageDailyMinor ?? details.additionalMileageMinor;
  const additionalMileageWeeklyMinor =
    details.additionalMileageWeeklyMinor ?? additionalMileageDailyMinor;
  const additionalMileageMonthlyMinor =
    details.additionalMileageMonthlyMinor ?? additionalMileageDailyMinor;

  const formatExtraKmCharge = (minor?: number) => {
    const formatted = minor
      ? formatConverted(minor)
      : formatMoney(convertMinor(136, "USD", currency), currency, locale);
    return `${formatted} / ${kmUnit}`;
  };

  // Per-period chauffeur charges (API values or scaled fallback)
  const chauffeurDailyMinor = details.chauffeurDailyMinor;
  const chauffeurWeeklyMinor =
    details.chauffeurWeeklyMinor ??
    (chauffeurDailyMinor ? chauffeurDailyMinor * 7 : 540 * 7);
  const chauffeurMonthlyMinor =
    details.chauffeurMonthlyMinor ??
    (chauffeurDailyMinor ? chauffeurDailyMinor * 22 : 540 * 22);

  const formatChauffeur = (minor: number | undefined, unit: string) => {
    const formatted = minor
      ? formatConverted(minor)
      : formatMoney(convertMinor(540, "USD", currency), currency, locale);
    return `${formatted} / ${unit}`;
  };

  const pricingPeriods: PricingPeriodData[] = [
    {
      key: "day",
      price: daily,
      originalPrice: originalDaily,
      unit: dayUnit,
      includedMileageText: formatKm(dailyMileageKm),
      additionalMileageText: formatExtraKmCharge(additionalMileageDailyMinor),
      chauffeurText: formatChauffeur(chauffeurDailyMinor, dayUnit),
    },
    {
      key: "week",
      price: weekly,
      originalPrice: originalWeekly,
      unit: weekUnit,
      includedMileageText: formatKm(weeklyMileageKm),
      additionalMileageText: formatExtraKmCharge(additionalMileageWeeklyMinor),
      chauffeurText: formatChauffeur(chauffeurWeeklyMinor, weekUnit),
    },
    {
      key: "month",
      price: monthly,
      originalPrice: originalMonthly,
      unit: monthUnit,
      includedMileageText: formatKm(monthlyMileageKm),
      additionalMileageText: formatExtraKmCharge(additionalMileageMonthlyMinor),
      chauffeurText: formatChauffeur(chauffeurMonthlyMinor, monthUnit),
    },
  ];

  const rawImages =
    "images" in listing && Array.isArray(listing.images)
      ? listing.images
          .filter(
            (src): src is string =>
              typeof src === "string" && src.trim().length > 0,
          )
          .map(normalizeImageSrc)
          .filter(Boolean)
      : [];

  const detailPath = listingPath({
    city: listing.city,
    make: listing.make,
    model: listing.model,
    id: listing.id,
  });
  const galleryImages = rawImages.length > 0 ? rawImages : [...FALLBACK_IMAGES];

  const breadcrumbLinkClass =
    "inline-flex shrink-0 items-center text-center text-[14px] font-medium leading-[1.5] tracking-normal text-text-secondary no-underline transition-colors hover:text-text-primary hover:no-underline md:text-[16px]";

  const engineLabel =
    details.engine?.trim() || tf("fallbackEngine", "3.0L V6 Twin-Turbo");

  const overviewRows: Array<{ label: string; value: string }> = [
    {
      label: tf("make", "Make"),
      value: listing.make,
    },
    {
      label: tf("model", "Model"),
      value: listing.model,
    },
    {
      label: tf("bodyType", body("title")),
      value: body(listing.bodyType),
    },
    {
      label: tf("mileage", "Mileage"),
      value: details.mileageLabel?.trim() || tf("fallbackMileage", "12,500 km"),
    },
    {
      label: tf("engine", "Engine"),
      value: engineLabel,
    },
    {
      label: tf("horsepower", "Horsepower"),
      value: details.horsepower?.trim() || tf("fallbackHorsepower", "180 hp"),
    },
    {
      label: tf("transmissionLabel", "Transmission"),
      value: t(listing.transmission),
    },
    {
      label: tf("fuelType", "Fuel Type"),
      value: details.fuelType?.trim() || tf("gasoline", "Gasoline"),
    },
    {
      label: tf("mpg", "Mpg"),
      value: details.mpgLabel?.trim() || tf("fallbackMpg", "22 City / 30 Hwy"),
    },
    {
      label: tf("seatingCapacity", "Seating Capacity"),
      value: t.has("passengers")
        ? t("passengers", { count: listing.seats })
        : t("seats", { count: listing.seats }),
    },
    {
      label: tf("extColor", "Ext. Color"),
      value:
        details.exteriorColor?.trim() ||
        tf("fallbackExtColor", "Obsidian Black"),
    },
    {
      label: tf("intColor", "Int. Color"),
      value:
        details.interiorColor?.trim() ||
        tf("fallbackIntColor", "Beige Leather"),
    },
  ];

  const defaultFeatureItems = [
    tf("featureBackupCamera", "Backup Camera"),
    tf("featureCleanTitle", "Clean Title"),
    tf("featureNoAccidents", "No Accidents"),
  ];

  const featureCategories: FeatureCategoryData[] = [
    {
      key: "comfort",
      title: tf("featureComfort", "Comfort & Convenience"),
      items:
        details.features?.comfort && details.features.comfort.length > 0
          ? details.features.comfort
          : defaultFeatureItems,
      expandedFallbackItems: [
        tf("fallbackComfort1", "Dual-Zone Climate Control"),
        tf("fallbackComfort2", "Keyless Entry & Push Start"),
        tf("fallbackComfort3", "Leather Upholstery"),
      ],
    },
    {
      key: "technology",
      title: tf("featureTechnology", "Technology & Connectivity"),
      items:
        details.features?.technology && details.features.technology.length > 0
          ? details.features.technology
          : defaultFeatureItems,
      expandedFallbackItems: [
        tf("fallbackTech1", "Apple CarPlay & Android Auto"),
        tf("fallbackTech2", "Bluetooth Audio & Hands-Free"),
        tf("fallbackTech3", "Digital Instrument Cluster"),
      ],
    },
    {
      key: "safety",
      title: tf("featureSafety", "Safety & driver assistance"),
      items:
        details.features?.safety && details.features.safety.length > 0
          ? details.features.safety
          : defaultFeatureItems,
      expandedFallbackItems: [
        tf("fallbackSafety1", "Adaptive Cruise Control"),
        tf("fallbackSafety2", "Blind Spot Monitoring"),
        tf("fallbackSafety3", "360° Parking Sensors"),
      ],
    },
    {
      key: "appearance",
      title: tf("featureAppearance", "Appearance & Style"),
      items:
        details.features?.appearance && details.features.appearance.length > 0
          ? details.features.appearance
          : defaultFeatureItems,
      expandedFallbackItems: [
        tf("fallbackAppearance1", "LED Headlights"),
        tf("fallbackAppearance2", "Alloy Wheels"),
        tf("fallbackAppearance3", "Panoramic Sunroof"),
      ],
    },
  ];

  const rentalTermItems: RentalTermItem[] = [
    {
      key: "mileagePolicy",
      label: tf("mileagePolicy", "Mileage Policy"),
      tooltip:
        details.mileagePolicyText?.trim() ||
        tf(
          "mileagePolicyTooltip",
          "Included mileage applies per selected period. Extra distance beyond the limit is billed per km.",
        ),
    },
    {
      key: "fuelPolicy",
      label: tf("fuelPolicy", "Fuel Policy"),
      tooltip:
        details.fuelPolicyText?.trim() ||
        tf(
          "fuelPolicyTooltip",
          "Full-to-full fuel policy: return the vehicle with the same fuel level as provided at pickup.",
        ),
    },
    {
      key: "depositPolicy",
      label: tf("depositPolicy", "Deposit Policy"),
      tooltip:
        details.depositPolicyText?.trim() ||
        tf(
          "depositPolicyTooltip",
          "A refundable security deposit may be required at pickup and is released after vehicle inspection.",
        ),
    },
    {
      key: "rentalPolicy",
      label: tf("rentalPolicy", "Rental Policy"),
      tooltip:
        details.rentalPolicyText?.trim() ||
        tf(
          "rentalPolicyTooltip",
          "Valid driver's license, ID or passport, and minimum age requirements apply at rental pickup.",
        ),
    },
  ];

  const phoneHref = details.supplierPhone
    ? `tel:${details.supplierPhone}`
    : "#";
  const whatsappHref = details.supplierWhatsapp
    ? `https://wa.me/${details.supplierWhatsapp.replace(/\D/g, "")}`
    : "#";

  const dealerLocationLabel = details.locationLabel?.trim() || cityName;

  const compactDrawerLocation =
    details.locationLabel?.trim() ||
    (t.has("fallbackDealerCityCountry")
      ? t("fallbackDealerCityCountry", { city: cityName })
      : `${cityName}, Pakistan`);

  const carFleetFallback =
    details.carFleet && details.carFleet.length > 0
      ? details.carFleet
      : [
          tf("fallbackFleetCommercial", "Commercial"),
          tf("fallbackFleetSuv", "SUV"),
          tf("fallbackFleetLuxury", "Luxury"),
          tf("fallbackFleetHybrid", "Hybrid"),
          tf("fallbackFleetConvertible", "Convertible"),
          tf("fallbackFleetSupercar", "Supercar"),
        ];

  const listedInFallback =
    details.listedIn && details.listedIn.length > 0
      ? details.listedIn
      : [tf("fallbackListedIn1", "Sports Car Rentals in Model Town")];

  const paymentModesFallback =
    details.paymentModes && details.paymentModes.length > 0
      ? details.paymentModes
      : tf("fallbackPaymentModes", "Cash, Credit Card, Debit Card, Crypto")
          .split(/,|،/)
          .map((mode) => mode.trim())
          .filter(Boolean);

  const defaultHours = tf("defaultOpeningHours", "9:00 AM - 7:00 PM");
  const dayKeys = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ] as const;
  const fallbackDays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ] as const;

  const openStatusLabel = tf("openStatus", "Open");
  const closesAtTime =
    details.closesAtLabel ?? tf("defaultClosesAtTime", "7:00 PM");
  const closesAtLabel = t.has("closesAt")
    ? t("closesAt", { time: closesAtTime })
    : `Closes at ${closesAtTime}`;

  const schedule = dayKeys.map((key, idx) => ({
    dayIndex: idx,
    label: tf(key, fallbackDays[idx]),
    hours:
      details.openingHours?.find((d) => d.dayIndex === idx)?.hours ??
      defaultHours,
  }));
  const companySlug = details.supplierSlug?.trim() || slugify(listing.supplier);

  const dealerHref = `/company/${market.city}/${companySlug}`;

  const contactLabels = {
    call: tf("call", "Call"),
    whatsapp: tf("whatsapp", "WhatsApp"),
    callNow: tf("callNow", "Call now"),
    continueToWhatsapp: tf("continueToWhatsapp", "Continue to WhatsApp"),
    close: tf("close", "Close"),
    saferTransactionTitle: tf(
      "saferTransactionTitle",
      "Tips for a safer transaction:",
    ),
    saferTransactionTip1: tf(
      "saferTransactionTip1",
      "Check the condition of the item",
    ),
    saferTransactionTip2: tf(
      "saferTransactionTip2",
      "Meet the seller in person",
    ),
    saferTransactionTip3: tf("saferTransactionTip3", "Don’t wire money online"),
  };

  return (
    <article className="w-full">
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: homeLabel, path: "/" },
          { name: cityName, path: catalogPath(market.city) },
          {
            name: listing.make,
            path: catalogPath(market.city, { make: listing.makeSlug }),
          },
          { name: fullTitle },
        ])}
      />
      <JsonLd
        data={vehicleJsonLd(
          { ...listing, fuelType: details.fuelType, images: rawImages },
          locale,
          detailPath,
          { priceMinor: dailyConvertedMinor, currency },
        )}
      />

      {/* Breadcrumb Bar */}
      <div className="w-full bg-background-primary">
        <LayoutWrapper className="flex min-h-12 items-center py-3 md:min-h-16 md:py-[var(--spacing-space-20)]">
          <nav aria-label={breadcrumbLabel} className="w-full">
            <ol className="flex flex-nowrap items-center gap-[var(--spacing-space-6)] overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap">
              <li className="inline-flex shrink-0 items-center">
                <Link href="/" className={breadcrumbLinkClass}>
                  {homeLabel}
                </Link>
              </li>

              <li
                aria-hidden="true"
                className="inline-flex shrink-0 items-center"
              >
                <ChevronRightIcon className="size-4 shrink-0 text-text-secondary rtl:rotate-180" />
              </li>

              <li className="inline-flex shrink-0 items-center">
                <Link
                  href={catalogPath(market.city)}
                  className={breadcrumbLinkClass}
                >
                  {cityName}
                </Link>
              </li>

              <li
                aria-hidden="true"
                className="inline-flex shrink-0 items-center"
              >
                <ChevronRightIcon className="size-4 shrink-0 text-text-secondary rtl:rotate-180" />
              </li>

              <li className="inline-flex shrink-0 items-center">
                <Link
                  href={catalogPath(market.city, { make: listing.makeSlug })}
                  className={breadcrumbLinkClass}
                >
                  {listing.make}
                </Link>
              </li>

              <li
                aria-hidden="true"
                className="inline-flex shrink-0 items-center"
              >
                <ChevronRightIcon className="size-4 shrink-0 text-text-secondary rtl:rotate-180" />
              </li>

              <li className="inline-flex shrink-0 items-center">
                <span
                  aria-current="page"
                  className="inline-flex items-center text-[14px] font-medium leading-[1.5] tracking-normal text-text-primary no-underline md:text-[16px]"
                >
                  {fullTitle}
                </span>
              </li>
            </ol>
          </nav>
        </LayoutWrapper>
      </div>

      <LayoutWrapper className="pb-24 sm:pb-[var(--spacing-space-20)]">
        {/* Mobile & Tablet Gallery (< lg) */}
        <ListingMobileGallery
          images={galleryImages}
          title={fullTitle}
          isFeatured={Boolean(listing.featured)}
          premiumLabel={premiumLabel}
          prevLabel={prevImageLabel}
          nextLabel={nextImageLabel}
        />

        {/* Desktop Gallery (lg+) */}
        <ListingDesktopGallery
          images={galleryImages}
          title={fullTitle}
          isFeatured={Boolean(listing.featured)}
          premiumLabel={premiumLabel}
          prevLabel={prevImageLabel}
          nextLabel={nextImageLabel}
          showMoreLabel={showMoreImagesLabel}
        />

        {/* Main Responsive Layout */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_411px]">
          {/* Left Column Group */}
          <div className="contents lg:flex lg:flex-col lg:gap-[var(--spacing-space-20)]">
            {/* 1. Title + Location + Last Updated + Action Buttons */}
            <header className="order-1 flex flex-col gap-[var(--spacing-space-12)] sm:gap-[var(--spacing-space-16)]">
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <h1 className="text-[20px] font-medium leading-[1.3] tracking-tight text-text-primary sm:text-[24px] lg:text-[32px] lg:leading-[1.35]">
                  {headingTitle}
                </h1>

                <div className="flex shrink-0 items-center gap-[var(--spacing-space-8)]">
                  <Button variant="outline" size="icon" aria-label={shareLabel}>
                    <ShareIcon />
                  </Button>

                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={saveLabel}
                    className="hover:border-foreground/30 hover:text-foreground"
                  >
                    <HeartIcon />
                  </Button>
                </div>
              </div>

              <div className="flex flex-col gap-[var(--spacing-space-4)] text-[14px] font-normal leading-[1.5] tracking-normal text-text-secondary sm:text-[16px]">
                <p className="flex items-center gap-[var(--spacing-space-6)]">
                  <MapPin className="size-4 shrink-0" />
                  <span>{dealerLocationLabel}</span>
                </p>
                <p className="flex items-center gap-[var(--spacing-space-6)]">
                  <Clock className="size-4 shrink-0" />
                  <span>
                    {details.updatedAtLabel ??
                      tf("lastUpdatedDefault", "Recently updated")}
                  </span>
                </p>
              </div>
            </header>

            {/* 2. Pricing Card */}
            <div className="order-2">
              <ListingPricingCard
                title={pricingTitle}
                periods={pricingPeriods}
                includedMileageLabel={tf(
                  "includedMileage",
                  "Included mileage limit",
                )}
                additionalMileageLabel={tf(
                  "additionalMileageCharges",
                  "Additional mileage charges",
                )}
                chauffeurLabel={tf(
                  "chauffeurCharges",
                  "Additional Chauffeur / Driver charges",
                )}
                chauffeurTooltip={
                  details.chauffeurTooltipText?.trim() ||
                  tf(
                    "chauffeurTooltip",
                    "Optional professional chauffeur service billed per selected rental period.",
                  )
                }
              />
            </div>

            {/* 3. Overview Card */}
            <section className="order-4 flex flex-col gap-[var(--spacing-space-16)] rounded-[var(--radius-24)] border border-border-default bg-background-primary p-4 sm:gap-[var(--spacing-space-20)] sm:p-8">
              <h2 className="text-[20px] font-semibold leading-[1.26] tracking-[-0.02em] text-text-primary sm:text-[24px]">
                {overviewTitle}
              </h2>

              <dl className="grid grid-cols-1 gap-x-8 lg:grid-cols-2">
                {overviewRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex min-h-[52px] items-center justify-between gap-[var(--spacing-space-6)] border-b border-border-subtle py-[var(--spacing-space-12)] last:border-b-0 sm:min-h-[56px] sm:py-[var(--spacing-space-16)] lg:[&:nth-last-child(-n+2)]:border-b-0"
                  >
                    <dt className="text-[14px] font-normal leading-[1.5] text-text-secondary sm:text-[15px]">
                      {row.label}
                    </dt>
                    <dd className="text-end text-[14px] font-medium leading-[1.5] text-text-primary sm:text-[15px]">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* 4. Features Card */}
            <div className="order-5">
              <ListingFeaturesCard
                featuresTitle={featuresTitle}
                categories={featureCategories}
                viewAllFeaturesLabel={viewAllFeaturesLabel}
                showLessLabel={showLessFeaturesLabel}
              />
            </div>

            {/* 5. Documents Required Card (Separate Section) */}
            <div className="order-6">
              <ListingDocumentsCard
                title={tf("documentsRequiredTitle", "Documents Required")}
                subtitle={tf(
                  "documentsRequiredSubtitle",
                  "Please have the following valid documents ready when renting a car. Requirements vary by destination and rental provider.",
                )}
                localTabLabel={tf("documentsTabLocal", "Local")}
                internationalTabLabel={tf(
                  "documentsTabInternational",
                  "International",
                )}
                localItems={[
                  {
                    label: tf(
                      "docLocalDrivingLicense",
                      "Valid local driving license",
                    ),
                  },
                  {
                    label: tf(
                      "docNationalIdOrPermit",
                      "National ID or residence permit",
                    ),
                    note: tf(
                      "docResidenceVisaNote",
                      "(A residence visa may be accepted, where applicable)",
                    ),
                  },
                ]}
                localFooter={tf(
                  "documentsLocalFooter",
                  "Document requirements vary by destination and rental provider. Confirm the accepted documents before booking.",
                )}
                internationalItems={[
                  { label: tf("docPassport", "Passport") },
                  {
                    label: tf("docVisitVisa", "Visit visa (where required)"),
                  },
                  {
                    label: tf(
                      "docHomeDrivingLicense",
                      "Home country driving license",
                    ),
                  },
                  {
                    label: tf("docIdp", "International Driving Permit (IDP)"),
                  },
                ]}
                internationalFooter={tf(
                  "documentsInternationalFooter",
                  "An IDP may be required depending on your license and destination. Confirm license and visa requirements with the rental provider.",
                )}
              />
            </div>
          </div>

          {/* Dealer Info & Contact Card */}
          <aside className="order-3 flex h-fit w-full flex-col gap-[var(--spacing-space-16)] rounded-[var(--radius-24)] border border-border-default bg-background-primary p-4 sm:gap-[var(--spacing-space-20)] sm:p-[var(--spacing-space-24)] lg:sticky lg:top-28 lg:col-start-2 lg:row-start-1 lg:order-none">
            {/* Dealer Header */}
            <div className="flex items-center gap-[var(--spacing-space-12)]">
              <div className="relative flex size-[52px] shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-default bg-background-secondary text-sm font-semibold text-text-primary">
                {details.supplierLogo ? (
                  <Image
                    src={details.supplierLogo}
                    alt={listing.supplier}
                    fill
                    sizes="52px"
                    className="object-cover"
                  />
                ) : (
                  <span>{listing.supplier.slice(0, 2).toUpperCase()}</span>
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col">
                <p className="flex items-center gap-1.5 text-[17px] font-semibold leading-tight text-text-primary sm:text-[18px]">
                  <span className="truncate">{listing.supplier}</span>
                  <ShieldIcon className="size-4 shrink-0 text-primary" />
                </p>
              </div>
            </div>

            <hr className="border-t border-border-subtle" />

            {/* Other Details */}
            <div className="flex flex-col gap-[var(--spacing-space-12)]">
              <DealerOpeningHours
                openStatusLabel={openStatusLabel}
                closesAtLabel={closesAtLabel}
                schedule={schedule}
              />

              <hr className="border-t border-border-subtle" />

              {/* Rental Terms with hover/focus tooltips */}
              <ListingRentalTerms
                title={tf("rentalTerms", "Rental Terms")}
                items={rentalTermItems}
              />

              <hr className="border-t border-border-subtle" />

              {/* Dealer's Info & Location */}
              <div className="py-[var(--spacing-space-4)] sm:py-[var(--spacing-space-12)]">
                <ListingDealerDrawer
                  labels={{
                    triggerLabel: tf(
                      "dealerInfoLocation",
                      "Dealer's Info & Location",
                    ),
                    drawerTitle: tf("dealerInfoTitle", "Dealer Information"),
                    viewMoreDetail: tf("viewMoreDetail", "View more detail"),
                    viewAllCarsByDealer: tf(
                      "viewAllCarsByDealer",
                      "View All Cars by this Dealer",
                    ),
                    carFleetTitle: tf("carFleet", "Car Fleet"),
                    listedInTitle: tf("listedIn", "Listed In"),
                    paymentModesLabel: tf("paymentModes", "Payment Modes"),
                    closeLabel: tf("close", "Close"),
                    paymentModes: {
                      title: pm("title"),
                      closeLabel: tf("close", "Close"),
                      crypto: {
                        title: pm("crypto.title"),
                        description: pm("crypto.description"),
                      },
                      cash: {
                        title: pm("cash.title"),
                        description: pm("cash.description"),
                      },
                      credit: {
                        title: pm("credit.title"),
                        description: pm("credit.description"),
                      },
                      debit: {
                        title: pm("debit.title"),
                        description: pm("debit.description"),
                      },
                      tipPrefix: pm("tipPrefix"),
                      tipBody: pm("tipBody"),
                      tipSuffix: pm("tipSuffix"),
                      depositNote: pm("depositNote"),
                    },
                  }}
                  supplierName={listing.supplier}
                  locationLabel={compactDrawerLocation}
                  mapPreviewImage={details.mapPreviewImage}
                  dealerHref={dealerHref}
                  carFleet={carFleetFallback}
                  listedIn={listedInFallback}
                  paymentModes={paymentModesFallback}
                />
              </div>
            </div>

            {/* Action Buttons inside card for Tablet & Desktop (sm+) */}
            <ListingContactActions
              supplierName={listing.supplier}
              supplierLogo={details.supplierLogo}
              phoneHref={phoneHref}
              whatsappHref={whatsappHref}
              hasWhatsappNumber={Boolean(details.supplierWhatsapp)}
              labels={contactLabels}
              className="hidden grid-cols-2 gap-[var(--spacing-space-12)] sm:grid"
            />
          </aside>
        </div>
      </LayoutWrapper>

      <Suspense fallback={<ListingSkeleton />}>
        <ListingSection
          market={market}
          locale={locale}
          heading={tf("recommendedCarRentals", "Recommended Car Rentals")}
          sliderVariant="related"
          query={{
            country: market.country,
            city: market.city,
            locale,
            sort: "recommended",
            page: 1,
            limit: 6,
          }}
        />
      </Suspense>

      {/* Sticky Bottom Action Bar for Mobile (< sm) */}
      <ListingContactActions
        supplierName={listing.supplier}
        supplierLogo={details.supplierLogo}
        phoneHref={phoneHref}
        whatsappHref={whatsappHref}
        hasWhatsappNumber={Boolean(details.supplierWhatsapp)}
        labels={contactLabels}
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-[var(--spacing-space-12)] border-t border-border-default bg-background-primary px-4 py-3 shadow-[var(--shadow-medium)] sm:hidden"
      />
      <LandingFaqSection />
    </article>
  );
}
