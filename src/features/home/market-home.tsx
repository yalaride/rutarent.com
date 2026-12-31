import { Suspense } from "react";
import { getTranslations } from "next-intl/server";

import { JsonLd } from "@/server/seo/JsonLd";
import type { AppLocale } from "@/domain/geo/locales";
import { getCountry, localize, type Market } from "@/domain/geo/markets";
import { countryHubPath } from "@/domain/routing/country-paths";
import { cityRentPath } from "@/domain/routing/rent-paths";
import LayoutWrapper from "@/components/layout/LayoutWrapper";
import { MarketHomeHero } from "@/components/landing-hero/market-home-hero";
import { ListingSection } from "@/features/catalog/listing-section";
import { ListingSkeleton } from "@/features/catalog/listing-skeleton";
import { BrowseCarsSection } from "@/features/catalog/broswer-car-section";
import {
  PopularCitiesSlider,
  type PopularCityItem,
} from "@/components/landing-slider/cities-section";
import { DealerBanner } from "@/components/banner/Dealer-Banner";
import { BlogSection } from "@/components/blog/Blog-Section";
import LandingFaqSection from "@/components/faqs/Landing-Section-faqs";
import { AppDownloadCta } from "@/components/cta/App-Download-CTA";
import { LandingRentalGuideSection } from "@/features/home/landing-rental-guide";
import {
  breadcrumbJsonLd,
  organizationJsonLd,
  websiteJsonLd,
} from "@/server/seo/metadata";

export async function MarketHome({
  market,
  locale,
  scope = "city",
}: {
  market: Market;
  locale: AppLocale;
  scope?: "city" | "country";
}) {
  const [t, footerT] = await Promise.all([
    getTranslations({ locale }),
    getTranslations({ locale, namespace: "Footer" }),
  ]);
  const cityName = localize(market.cityNames, locale);
  const countryName = localize(market.countryNames, locale);
  const countryPath = countryHubPath(market.country);

  const country = getCountry(market.country);

  const popularCities: PopularCityItem[] =
    country && country.cities.length > 1
      ? country.cities
          .filter((city) => scope === "country" || city.slug !== market.city)
          .map((city) => ({
            slug: city.slug,
            name: localize(city.names, locale),
            href: cityRentPath(city.slug),
          }))
      : [];

  return (
    <>
      <JsonLd
        data={organizationJsonLd({
          telephone: footerT.has("contactPhone")
            ? footerT("contactPhone")
            : undefined,
          email: footerT.has("contactEmail")
            ? footerT("contactEmail")
            : undefined,
        })}
      />
      <JsonLd data={websiteJsonLd(market, locale)} />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: t("Listings.home"), path: "/" },
          ...(scope === "city"
            ? countryPath === "/"
              ? [{ name: cityName }]
              : [{ name: countryName, path: countryPath }, { name: cityName }]
            : [{ name: countryName }]),
        ])}
      />

      <MarketHomeHero market={market} locale={locale} scope={scope} />

      <section className="py-6 md:py-10">
        <BrowseCarsSection city={market.city} cityName={cityName} />
      </section>

      <Suspense
        fallback={
          <LayoutWrapper variant="landing" className="mt-6 md:mt-10">
            <ListingSkeleton />
          </LayoutWrapper>
        }
      >
        <ListingSection
          includeSchema
          containerVariant="landing"
          market={market}
          locale={locale}
          query={{
            country: market.country,
            city: market.city,
            locale,
            sort: "recommended",
            page: 1,
            limit: 6,
          }}
          allCities={scope === "country"}
          heading={t("Listings.bestDealsTitle")}
          subtitle={t("Listings.bestDealsSubtitle")}
          viewAllLabel={t("Listings.shopAllDeals")}
          viewAllHref={cityRentPath(market.city)}
        />
      </Suspense>

      <PopularCitiesSlider
        countryName={countryName}
        cities={popularCities}
        fallbackSubtitle={countryName}
      />
      <div className="mt-6 md:mt-10">
        <DealerBanner
          joinHref="/list-your-rental"
          pricingHref="/pricing"
          imageSrc="/banner/Dealer-Banner.jpg"
        />
      </div>

      <BlogSection />
      <AppDownloadCta
        googlePlayHref="https://play.google.com/store/apps"
        appStoreHref="https://apps.apple.com"
        imageSrc="/cta/Landing-Section-CTA.png"
      />
      <LandingRentalGuideSection locale={locale} countryCode={market.country} />
      <LandingFaqSection />
    </>
  );
}
