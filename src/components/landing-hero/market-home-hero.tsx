import Image from "next/image";
import { getTranslations } from "next-intl/server";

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
  const heroAlt = t("Hero.imageAlt", { place });

  return (
    <section className="relative z-20 flex h-[627px] w-full flex-col justify-between overflow-visible bg-background-section px-4 pt-24 pb-8 md:h-[499px] md:justify-center md:pt-0 md:pb-0 lg:h-[620px]">
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <Image
          src="/landing-page/hero.png"
          alt={heroAlt}
          fill
          priority
          sizes="100vw"
          className="hidden object-cover object-center lg:block"
        />
        <Image
          src="/landing-page/hero-tablet.png"
          alt={heroAlt}
          fill
          sizes="100vw"
          className="hidden object-cover object-center md:block lg:hidden"
        />
        <Image
          src="/landing-page/hero-mobile.png"
          alt={heroAlt}
          fill
          sizes="100vw"
          className="object-cover object-center md:hidden"
        />
        <div className="absolute inset-0 bg-black/45" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-between text-center md:flex-initial md:justify-center">
        <h1 className="text-h2 lg:text-title w-full max-w-[361px] font-semibold leading-[1.16] tracking-[-0.02em] text-text-inverse drop-shadow-sm md:max-w-[363px] lg:max-w-[637px] lg:font-semibold lg:leading-[1.1]">
          {t.rich("Hero.title", {
            city: place,
            place,
            line: (chunks) => <span className="block">{chunks}</span>,
          })}
        </h1>

        <div className="mt-auto w-full md:mt-8 lg:mt-10">
          <SearchPanel country={market.country} city={market.city} />
        </div>
      </div>
    </section>
  );
}
