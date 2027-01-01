import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";

import LayoutWrapper from "@/components/layout/LayoutWrapper";
import {
  LandingFaqAccordion,
  type FaqItem,
} from "@/components/faqs/Landing-Section-faqs-client";
import { JsonLd } from "@/server/seo/JsonLd";
import type { CurrencyCode } from "@/domain/currency/currencies";
import { convertMinor, formatMoney } from "@/domain/currency/format";
import { isLocale } from "@/domain/geo/locales";
import { getMarket } from "@/domain/geo/markets";
import { catalogPath, cityRentPath } from "@/domain/routing/rent-paths";
import { Link } from "@/i18n/navigation";
import { getDisplayCurrency } from "@/server/preferences/currency";
import { faqJsonLd } from "@/server/seo/metadata";

const FAQ_KEYS = ["q1", "q2", "q3", "q4", "q5", "q6"] as const;

const PRICE_ROWS = [
  { model: "2023 Toyota Camry XSE", daily: 39, weekly: 245, monthly: 820 },
  { model: "2024 Nissan Altima SV", daily: 35, weekly: 220, monthly: 740 },
  { model: "2023 Honda Civic Sport", daily: 32, weekly: 205, monthly: 680 },
  { model: "2023 Hyundai Tucson", daily: 45, weekly: 285, monthly: 920 },
  { model: "2024 Kia Sportage", daily: 48, weekly: 300, monthly: 960 },
  { model: "2023 Toyota Land Cruiser", daily: 140, weekly: 880, monthly: 2900 },
  { model: "2023 Porsche 718 Cayman", daily: 330, weekly: 2100, monthly: 6800 },
  {
    model: "2024 Mercedes-Benz G63",
    daily: 410,
    weekly: 2600,
    monthly: 8400,
  },
] as const;

const DUBAI_AREAS = [
  "dubaiMarina",
  "downtownDubai",
  "businessBay",
  "jlt",
  "alBarsha",
  "deira",
  "palmJumeirah",
] as const;

const AIRPORTS = [
  { key: "dxb", city: "dubai" },
  { key: "dwc", city: "dubai" },
  { key: "auh", city: "abu-dhabi" },
  { key: "shj", city: "sharjah" },
  { key: "rkt", city: "ras-al-khaimah" },
] as const;

const OTHER_EMIRATES = [
  { key: "abuDhabi", city: "abu-dhabi" },
  { key: "sharjah", city: "sharjah" },
  { key: "ajman", city: "ajman" },
  { key: "rasAlKhaimah", city: "ras-al-khaimah" },
  { key: "fujairah", city: null },
  { key: "alAin", city: null },
  { key: "ummAlQuwain", city: null },
] as const;

function formatGuidePrice(
  amountUsd: number,
  displayCurrency: CurrencyCode,
  locale: string,
) {
  return formatMoney(
    convertMinor(Math.round(amountUsd * 100), "USD", displayCurrency),
    displayCurrency,
    locale,
  );
}

function LinkOrText({
  href,
  children,
}: {
  href?: string;
  children: ReactNode;
}) {
  if (href) {
    return (
      <Link
        href={href}
        className="transition-colors hover:text-text-primary"
      >
        {children}
      </Link>
    );
  }
  return <span>{children}</span>;
}

/**
 * Static SEO block for the search page only — Figma 6877:11728.
 * Price table + city editorial + FAQ + Popular Locations.
 */
export async function SearchSeoSection({
  city,
  cityName,
  fallbackCurrency,
}: {
  city: string;
  cityName: string;
  fallbackCurrency: CurrencyCode;
}) {
  const [locale, t, displayCurrency] = await Promise.all([
    getLocale(),
    getTranslations("SearchSeo"),
    getDisplayCurrency(fallbackCurrency),
  ]);

  const faqs: FaqItem[] = FAQ_KEYS.map((key) => ({
    id: key,
    question: t(`faq.${key}.question`),
    answer: t(`faq.${key}.answer`),
  }));

  const articleTitle = t("articleTitle", { city: cityName });
  const articleIntro = t("intro", { city: cityName });
  const sections = [
    { heading: t("whyHeading"), body: t("whyBody") },
    { heading: t("budgetHeading"), body: t("budgetBody", { city: cityName }) },
    { heading: t("periodsHeading"), body: t("periodsBody") },
  ] as const;

  const dubaiCatalog = catalogPath("dubai");
  const popularSearches = [
    {
      key: "cheap",
      href: catalogPath(city, { bodyType: "economy", sort: "price_asc" }),
    },
    {
      key: "monthly",
      href: catalogPath(city, { term: "monthly" }),
    },
    {
      key: "luxury",
      href: catalogPath(city, { bodyType: "luxury" }),
    },
    {
      key: "noDeposit",
      href: catalogPath(city, { deposit: "none" }),
    },
    {
      key: "suv",
      href: catalogPath(city, { bodyType: "suv" }),
    },
    {
      key: "sports",
      href: catalogPath(city, { bodyType: "sports" }),
    },
    {
      key: "weekly",
      href: catalogPath(city),
    },
  ] as const;

  const locationColumns = [
    {
      key: "areas",
      title: t("areasTitle"),
      items: DUBAI_AREAS.map((areaKey) => ({
        key: areaKey,
        label: t(`areas.${areaKey}`),
        href: dubaiCatalog,
      })),
    },
    {
      key: "airports",
      title: t("airportsTitle"),
      items: AIRPORTS.map((airport) => ({
        key: airport.key,
        label: t(`airports.${airport.key}`),
        href: catalogPath(airport.city, { pickup: "airport" }),
      })),
    },
    {
      key: "emirates",
      title: t("emiratesTitle"),
      items: OTHER_EMIRATES.map((emirate) => {
        const market =
          emirate.city != null ? getMarket("ae", emirate.city) : undefined;
        return {
          key: emirate.key,
          label: t(`emirates.${emirate.key}`),
          href: market ? cityRentPath(market.city) : undefined,
        };
      }),
    },
    {
      key: "searches",
      title: t("searchesTitle"),
      items: popularSearches.map((search) => ({
        key: search.key,
        label: t(`searches.${search.key}`, { city: cityName }),
        href: search.href,
      })),
    },
  ] as const;

  return (
    <section className="w-full bg-background-primary py-10 md:py-14 lg:py-20">
      <JsonLd data={faqJsonLd(faqs, isLocale(locale) ? locale : undefined)} />
      <LayoutWrapper className="flex flex-col gap-10 md:gap-14 lg:gap-16">
        {/* Price table */}
        <div className="w-full">
          <h2 className="mb-5 text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-text-primary md:mb-6 md:text-[32px]">
            {t("pricesTitle", { city: cityName })}
          </h2>
          <div className="overflow-x-auto rounded-(--radius-12) border border-border-subtle">
            <table className="w-full min-w-140 border-collapse text-start text-sm md:text-base">
              <thead>
                <tr className="bg-background-secondary text-text-secondary">
                  <th className="px-4 py-3.5 font-medium md:px-5">
                    {t("colModel")}
                  </th>
                  <th className="px-4 py-3.5 text-end font-medium md:px-5">
                    {t("colDaily")}
                  </th>
                  <th className="px-4 py-3.5 text-end font-medium md:px-5">
                    {t("colWeekly")}
                  </th>
                  <th className="px-4 py-3.5 text-end font-medium md:px-5">
                    {t("colMonthly")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {PRICE_ROWS.map((row) => (
                  <tr
                    key={row.model}
                    className="border-t border-border-subtle text-text-primary"
                  >
                    <td className="px-4 py-3.5 font-medium md:px-5">
                      {row.model}
                    </td>
                    <td className="px-4 py-3.5 text-end tabular-nums md:px-5">
                      {formatGuidePrice(row.daily, displayCurrency, locale)}
                    </td>
                    <td className="px-4 py-3.5 text-end tabular-nums md:px-5">
                      {formatGuidePrice(row.weekly, displayCurrency, locale)}
                    </td>
                    <td className="px-4 py-3.5 text-end tabular-nums md:px-5">
                      {formatGuidePrice(row.monthly, displayCurrency, locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Editorial — full content width on desktop */}
        <article className="w-full max-w-none text-start">
          <h2 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-text-primary lg:text-[32px] lg:leading-[1.2]">
            {articleTitle}
          </h2>
          <p className="mt-4 text-sm font-normal leading-normal text-text-secondary lg:mt-5 lg:text-base">
            {articleIntro}
          </p>
          {sections.map((section) => (
            <div key={section.heading} className="mt-8 lg:mt-10">
              <h3 className="text-lg font-semibold leading-[1.3] text-text-primary lg:text-[24px] lg:leading-tight">
                {section.heading}
              </h3>
              <p className="mt-3 text-sm font-normal leading-normal text-text-secondary lg:mt-4 lg:text-base">
                {section.body}
              </p>
            </div>
          ))}
        </article>

        {/* FAQ — merged into this block */}
        <LandingFaqAccordion embedded items={faqs} title={t("faqTitle")} />

        {/* Popular Locations — Figma 6919:9884 */}
        <div className="w-full">
          <div className="mb-6 max-w-3xl md:mb-8">
            <h2 className="text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-text-primary md:text-[32px]">
              {t("locationsTitle")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary md:text-base">
              {t("locationsSubtitle")}
            </p>
          </div>

          <div className="rounded-(--radius-16) bg-background-secondary p-5 sm:p-6 md:p-8">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {locationColumns.map((column) => (
                <div key={column.key} className="flex flex-col gap-3">
                  <h3 className="text-base font-semibold text-text-primary">
                    {column.title}
                  </h3>
                  <ul className="flex flex-col gap-2 text-sm font-medium leading-normal text-text-secondary">
                    {column.items.map((item) => (
                      <li key={item.key}>
                        <LinkOrText href={item.href}>{item.label}</LinkOrText>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </LayoutWrapper>
    </section>
  );
}
