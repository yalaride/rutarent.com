import { getTranslations } from "next-intl/server";

import type { OpeningHourRow } from "@/components/car-detail/dealer-opening-hours";
import type { DealerDrawerLabels } from "@/components/company/DealerInfoDrawer";
import type { AppLocale } from "@/domain/geo/locales";
import { localize, type Market } from "@/domain/geo/markets";

export type CompanyProfile = {
  slug: string;
  name: string;
};

export type DealerDrawerProps = {
  labels: DealerDrawerLabels;
  supplierName: string;
  locationLabel: string;
  branchLocations: string[];
  schedule: OpeningHourRow[];
  branchPickup: boolean;
  deliveryToYou: boolean;
  airportDelivery: boolean;
  fastDeliveryLocations: string[];
  carFleet: string[];
  languagesSpoken: string[];
  aboutDealer: string;
};

const DAY_KEYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

export async function getDealerDrawerProps({
  market,
  locale,
  company,
}: {
  market: Market;
  locale: AppLocale;
  company: CompanyProfile;
}): Promise<DealerDrawerProps> {
  const t = await getTranslations("Listings");
  const cityName = localize(market.cityNames, locale);
  const hours = t("defaultOpeningHours");

  return {
    labels: {
      triggerLabel: t("viewMoreDetail"),
      drawerTitle: t("dealerInfoTitle"),
      branchInCityTitle: t("branchInCity", { city: cityName }),
      viewMoreDetail: t("viewMoreDetail"),
      branchLocationsTitle: t("branchLocations"),
      shopTimingsTitle: t("shopTimings"),
      deliveryPickupTitle: t("deliveryPickupServices"),
      branchPickupLabel: t("branchPickup"),
      deliveryToYouLabel: t("deliveryToYou"),
      airportDeliveryLabel: t("airport"),
      fastDeliveryLocationsTitle: t("fastDeliveryLocations"),
      carFleetTitle: t("carFleet"),
      goodToKnowTitle: t("goodToKnow"),
      languagesSpokenTitle: t("languagesSpoken"),
      aboutDealerTitle: t("aboutDealer", { name: company.name }),
      callLabel: t("call"),
      whatsappLabel: t("whatsapp"),
      closeLabel: t("close"),
    },
    supplierName: company.name,
    locationLabel: t("fallbackDealerAddress"),
    branchLocations: [
      t("fallbackBranchLocation1"),
      t("fallbackBranchLocation2"),
    ],
    schedule: DAY_KEYS.map((key, dayIndex) => ({
      dayIndex,
      label: t(key),
      hours,
    })),
    branchPickup: true,
    deliveryToYou: true,
    airportDelivery: true,
    fastDeliveryLocations: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) =>
      t(`fallbackDeliveryLocation${n}`),
    ),
    carFleet: [
      t("fallbackFleetCommercial"),
      t("fallbackFleetSuv"),
      t("fallbackFleetLuxury"),
      t("fallbackFleetHybrid"),
      t("fallbackFleetConvertible"),
      t("fallbackFleetSupercar"),
    ],
    languagesSpoken: [
      t("fallbackLanguageEnglish"),
      t("fallbackLanguageArabic"),
      t("fallbackLanguageUrdu"),
      t("fallbackLanguageFrench"),
    ],
    aboutDealer: t("fallbackAboutDealer", {
      name: company.name,
      city: cityName,
    }),
  };
}
