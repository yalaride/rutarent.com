import Image from "next/image";
import { getTranslations } from "next-intl/server";

import LayoutWrapper from "@/components/layout/LayoutWrapper";
import type { AppLocale } from "@/domain/geo/locales";
import { localize, type Market } from "@/domain/geo/markets";
import { BrandSlider } from "@/features/catalog/brand-slider";
import { SearchPanel } from "@/features/search/search-panel";

type Brand = { slug: string; name: string };

const SECTION =
  "relative z-30 flex w-full flex-col overflow-visible bg-background-primary pt-24 pb-[var(--spacing-space-24)] md:h-[499px] md:justify-center md:bg-background-section md:pt-0 md:pb-0 lg:h-[620px]";

const TITLE =
  "mb-[var(--spacing-space-24)] w-full max-w-[361px] self-start text-h2 font-semibold leading-[1.16] tracking-[-0.02em] text-text-primary md:mb-0 md:max-w-[363px] md:self-center md:text-text-inverse md:drop-shadow-sm lg:max-w-[637px] lg:text-title lg:leading-[1.1]";

function HeroBackdrop({ alt }: { alt: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 hidden overflow-hidden bg-background-section md:block">
      <Image
        src="/landing-page/hero.png"
        alt={alt}
        fill
        priority
        sizes="100vw"
        className="hidden object-cover object-center lg:block"
      />
      <Image
        src="/landing-page/hero-tablet.png"
        alt={alt}
        fill
        sizes="100vw"
        className="object-cover object-center lg:hidden"
      />
      <div className="absolute inset-0 bg-black/45" />
    </div>
  );
}

export async function MarketHomeHero({
  market,
  locale,
  scope = "city",
  brands = [],
}: {
  market: Market;
  locale: AppLocale;
  scope?: "city" | "country";
  brands?: Brand[];
}) {
  const t = await getTranslations({ locale });
  const place =
    scope === "country"
      ? localize(market.countryNames, locale)
      : localize(market.cityNames, locale);

  return (
    <div className="min-h-85 bg-background-primary md:min-h-0 md:bg-transparent">
      <section className={SECTION}>
        <HeroBackdrop alt={t("Hero.imageAlt", { place })} />

        <LayoutWrapper className="relative z-10 flex flex-col items-stretch text-left md:items-center md:justify-center md:text-center">
          <h1 className={TITLE}>
            {t.rich("Hero.title", {
              city: place,
              place,
              line: (chunks) => <span className="block">{chunks}</span>,
            })}
          </h1>

          <div className="w-full md:mt-8 lg:mt-10">
            <SearchPanel country={market.country} city={market.city} />
          </div>
        </LayoutWrapper>
      </section>

      <div className="relative z-0 bg-background-primary">
        <BrandSlider city={market.city} brands={brands} />
      </div>
    </div>
  );
}
