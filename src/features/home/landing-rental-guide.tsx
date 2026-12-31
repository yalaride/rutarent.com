import { PortableText } from "@portabletext/react";
import { getTranslations } from "next-intl/server";

import LayoutWrapper from "@/components/layout/LayoutWrapper";
import type { AppLocale } from "@/domain/geo/locales";
import {
  LandingRentalGuideTable,
  type RentalGuideRow,
} from "@/features/home/landing-rental-guide-table";
import { getSanityRentalGuideByCountry } from "@/sanity/lib/rental-guide";

export async function LandingRentalGuideSection({
  locale,
  countryCode,
}: {
  locale: AppLocale;
  countryCode: string;
}) {
  const [t, guide] = await Promise.all([
    getTranslations({ locale, namespace: "RentalGuide" }),
    getSanityRentalGuideByCountry(countryCode, locale),
  ]);

  if (!guide) return null;

  const rows: RentalGuideRow[] = guide.table.map((row) => ({
    id: row.id,
    name: <PortableText value={row.name as never} />,
    whyVisit: <PortableText value={row.whyVisit as never} />,
    attractions: <PortableText value={row.attractions as never} />,
  }));

  return (
    <section className="bg-background-primary py-10 md:py-14 lg:py-16">
      <LayoutWrapper
        variant="landing"
        className="flex flex-col gap-8 md:gap-10"
      >
        <div className="w-full">
          <div className="text-[32px] font-semibold leading-[1.2] tracking-[-0.02em] text-text-primary md:text-[36px] lg:text-[40px]">
            <PortableText value={guide.title as never} />
          </div>
          <div className="mt-4 text-base font-normal leading-[1.6] text-text-secondary md:mt-5 md:text-lg md:leading-[1.6]">
            <PortableText value={guide.description as never} />
          </div>
        </div>

        <div className="w-full">
          <LandingRentalGuideTable
            rows={rows}
            colLocation={t("colLocation")}
            colWhyVisit={t("colWhyVisit")}
            colAttractions={t("colAttractions")}
            seeMoreLabel={t("seeMore")}
            seeLessLabel={t("seeLess")}
          />
        </div>
      </LayoutWrapper>
    </section>
  );
}
