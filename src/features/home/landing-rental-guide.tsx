import { getTranslations } from "next-intl/server";

import LayoutWrapper from "@/components/layout/LayoutWrapper";
import type { AppLocale } from "@/domain/geo/locales";
import { RENTAL_GUIDE_LOCATION_IDS } from "@/domain/geo/rental-guide";
import {
  LandingRentalGuideTable,
  type RentalGuideRow,
} from "@/features/home/landing-rental-guide-table";

export async function LandingRentalGuideSection({
  locale,
}: {
  locale: AppLocale;
}) {
  const t = await getTranslations({ locale, namespace: "RentalGuide" });

  const rows: RentalGuideRow[] = RENTAL_GUIDE_LOCATION_IDS.map((id) => ({
    id,
    name: t(`locations.${id}.name`),
    whyVisit: t(`locations.${id}.whyVisit`),
    attractions: t(`locations.${id}.attractions`),
  }));

  return (
    <section className="bg-background-primary py-10 md:py-14 lg:py-16">
      <LayoutWrapper variant="landing" className="flex flex-col gap-8 md:gap-10">
        <div className="w-full">
          <h2 className="text-[32px] font-semibold leading-[1.2] tracking-[-0.02em] text-text-primary md:text-[36px] lg:text-[40px]">
            {t("title")}
          </h2>
          <p className="mt-4 text-base font-normal leading-[1.6] text-text-secondary md:mt-5 md:text-lg md:leading-[1.6]">
            {t("intro")}
          </p>
        </div>

        <div className="w-full">
          <h3 className="text-[24px] font-semibold leading-[1.3] tracking-[-0.02em] text-text-primary md:text-[28px] lg:text-[32px]">
            {t("locationsTitle")}
          </h3>
          <p className="mt-3 text-base font-normal leading-[1.6] text-text-secondary md:mt-4 md:text-lg md:leading-[1.6]">
            {t("locationsIntro")}
          </p>
          <div className="mt-5 md:mt-6">
            <LandingRentalGuideTable
              rows={rows}
              colLocation={t("colLocation")}
              colWhyVisit={t("colWhyVisit")}
              colAttractions={t("colAttractions")}
              seeMoreLabel={t("seeMore")}
              seeLessLabel={t("seeLess")}
            />
          </div>
        </div>
      </LayoutWrapper>
    </section>
  );
}
