import type { ReactNode } from "react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";

import LayoutWrapper from "@/components/layout/LayoutWrapper";
import type { AppLocale } from "@/domain/geo/locales";
import { localize, type Market } from "@/domain/geo/markets";
import { SearchPanel } from "@/features/search/search-panel";

export async function MarketHomeHero({
  market,
  locale,
  scope = "city",
}: {
  market: Market;
  locale: AppLocale;
  scope?: "city" | "country";
}) {
  const t = await getTranslations({ locale });
  const place =
    scope === "country"
      ? localize(market.countryNames, locale)
      : localize(market.cityNames, locale);
  const line = (chunks: ReactNode) => <span className="block">{chunks}</span>;

  return (
    <div className="min-h-85 bg-background-primary md:min-h-0 md:bg-transparent">
      <section className="relative z-30 flex w-full flex-col overflow-visible bg-background-primary pt-24 pb-[var(--spacing-space-24)] md:h-[640px] md:justify-center md:bg-background-section md:pt-0 md:pb-0 lg:h-[868px]">
        <div className="pointer-events-none absolute inset-0 z-0 hidden overflow-hidden bg-background-section md:block">
          <Image
            src="/landing-page/hero-aerial.jpg"
            alt={t("Hero.imageAlt", { place })}
            fill
            priority
            sizes="100vw"
            className="origin-[22%_50%] scale-[1.28] object-cover object-[22%_50%] lg:origin-[34%_45%] lg:scale-[1.26] lg:object-[34%_45%]"
          />
        </div>

        <LayoutWrapper
          variant="landing"
          className="relative z-10 flex flex-col items-stretch text-left md:items-start"
        >
          <h1 className="mb-[var(--spacing-space-24)] w-full max-w-[361px] self-start text-h2 font-semibold leading-[1.16] tracking-[-0.02em] text-text-primary md:mb-0 md:max-w-[560px] md:text-h1 md:leading-[1.1] md:text-text-inverse lg:text-title lg:leading-[1.1]">
            <span className="md:hidden">
              {t.rich("Hero.title", { city: place, place, line })}
            </span>
            <span className="hidden md:block">{t.rich("Hero.driveTitle", { line })}</span>
          </h1>

          <div className="w-full md:mt-8 lg:mt-10">
            <SearchPanel country={market.country} city={market.city} />
          </div>
        </LayoutWrapper>
      </section>
    </div>
  );
}
