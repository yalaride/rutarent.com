"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { catalogPath } from "@/domain/routing/rent-paths";
import { BRAND_LOGOS, formatBrandName } from "@/domain/catalog/brand-logos";
import LayoutWrapper from "@/components/layout/LayoutWrapper";

type CatalogFilterParams = Parameters<typeof catalogPath>[1];

type TabKey = "bodyType" | "city" | "make" | "model" | "budget";

type BodyTypeKey =
  | "suv"
  | "sports"
  | "crossover"
  | "sedan"
  | "luxury"
  | "pickup"
  | "monthly"
  | "minivan"
  | "electric"
  | "fourByFour";

interface BrowseCategory {
  id: string;
  key: BodyTypeKey;
  count: number;
  image: string;
  query: NonNullable<CatalogFilterParams>;
}

interface CityGroup {
  title: string;
  cities: { label: string; slug: string }[];
}

interface ModelGroup {
  brand: string;
  models: { label: string; query: string }[];
}

interface BudgetOption {
  label: string;
  query: string;
}

const CAR_TYPE_IMAGES = [
  "/car-types/suv.png",
  "/car-types/sports.png",
  "/car-types/hybrid.png",
  "/car-types/sedan.png",
  "/car-types/luxary.png",
] as const;

const CATEGORIES: BrowseCategory[] = [
  {
    id: "suv",
    key: "suv",
    count: 488,
    image: CAR_TYPE_IMAGES[0],
    query: { bodyType: "suv" },
  },
  {
    id: "sports",
    key: "sports",
    count: 608,
    image: CAR_TYPE_IMAGES[1],
    query: { bodyType: "sports" },
  },
  {
    id: "crossover",
    key: "crossover",
    count: 285,
    image: CAR_TYPE_IMAGES[2],
    query: { bodyType: "crossover" },
  },
  {
    id: "sedan",
    key: "sedan",
    count: 1406,
    image: CAR_TYPE_IMAGES[3],
    query: { bodyType: "sedan" },
  },
  {
    id: "luxury",
    key: "luxury",
    count: 853,
    image: CAR_TYPE_IMAGES[4],
    query: { bodyType: "luxury" },
  },
  {
    id: "pickup",
    key: "pickup",
    count: 683,
    image: CAR_TYPE_IMAGES[0],
    query: { bodyType: "pickup" },
  },
  {
    id: "monthly",
    key: "monthly",
    count: 297,
    image: CAR_TYPE_IMAGES[1],
    query: { term: "monthly" },
  },
  {
    id: "minivan",
    key: "minivan",
    count: 955,
    image: CAR_TYPE_IMAGES[2],
    query: { bodyType: "van" },
  },
  {
    id: "electric",
    key: "electric",
    count: 1390,
    image: CAR_TYPE_IMAGES[3],
    query: { q: "electric" },
  },
  {
    id: "fourByFour",
    key: "fourByFour",
    count: 1485,
    image: CAR_TYPE_IMAGES[4],
    query: { q: "4x4" },
  },
];

// 20 popular brands from BRAND_LOGOS (5 columns x 4 rows)
const FEATURED_MAKE_SLUGS = [
  "toyota",
  "nissan",
  "bmw",
  "mercedes-benz",
  "audi",
  "ford",
  "honda",
  "hyundai",
  "kia",
  "lexus",
  "porsche",
  "land-rover",
  "lamborghini",
  "ferrari",
  "rolls-royce",
  "bentley",
  "chevrolet",
  "dodge",
  "jeep",
  "tesla",
] as const;

const TABS: TabKey[] = ["bodyType", "city", "make", "model", "budget"];

export function BrowseCarsSection({
  city,
  cityName,
}: {
  city: string;
  cityName: string;
}) {
  const t = useTranslations("BodyTypes");
  const [activeTab, setActiveTab] = useState<TabKey>("bodyType");
  const [isExpanded, setIsExpanded] = useState(false);

  const cityGroups = t.raw("cityGroups") as CityGroup[];
  const modelGroups = t.raw("modelGroups") as ModelGroup[];
  const budgetOptions = t.raw("budgetOptions") as BudgetOption[];

  return (
    <LayoutWrapper variant="landing">
      <section className="flex w-full flex-col gap-(--spacing-space-16) border-t-0 md:pb-(--spacing-space-40) lg:gap-6 lg:pb-(--spacing-space-0)">
        {/* Header: Explore Cars in Dubai v */}
        <h2 className="flex flex-wrap items-center gap-2 font-sans text-(length:--text-h4) font-semibold leading-[1.26] tracking-[-0.02em] text-text-primary md:text-(length:--text-h3) md:leading-[1.2]">
          <span>{t("explorePrefix")}</span>
          <span className="inline-flex items-center gap-1 border-b-2 border-primary text-primary">
            {cityName}
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        </h2>

        {/* Tabs Bar + Shop all Styles */}
        <div className="flex items-center justify-between gap-4 border-b border-border-default">
          <div
            role="tablist"
            aria-label={t("tabsAriaLabel")}
            className="flex items-center gap-1 overflow-x-auto sm:gap-2"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab)}
                  className={`relative shrink-0 whitespace-nowrap px-3 py-3 font-sans text-sm font-medium transition-colors ${
                    isActive
                      ? "border-b-2 border-text-primary text-text-primary"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {t(`tabs.${tab}`)}
                </button>
              );
            })}
          </div>

          <Link
            href={catalogPath(city, {})}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap py-3 font-sans text-sm font-medium text-primary transition hover:opacity-80"
          >
            <span>{t("shopAllStyles")}</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="rtl:rotate-180"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </Link>
        </div>

        {/* Tab 1: Body Type */}
        {activeTab === "bodyType" && (
          <>
            <div className="grid grid-cols-3 justify-items-center gap-(--spacing-space-12) md:grid-cols-4 md:gap-(--spacing-space-16) lg:grid-cols-5">
              {CATEGORIES.map((item, index) => {
                let visibilityClass = "flex";
                if (!isExpanded) {
                  if (index >= 8) {
                    visibilityClass = "hidden lg:flex";
                  } else if (index >= 6) {
                    visibilityClass = "hidden md:flex";
                  }
                }

                const href = catalogPath(city, item.query);

                return (
                  <Link
                    key={item.id}
                    href={href}
                    className={`${visibilityClass} h-42 w-full max-w-27.25 flex-col items-center justify-between gap-(--spacing-space-12) rounded-(--radius-16) bg-background-primary px-(--spacing-space-0) py-3.5 md:h-39.5 md:max-w-41 md:px-(--spacing-space-0) lg:h-44.75 lg:max-w-60.75 lg:px-(--spacing-space-20)`}
                  >
                    <div className="relative flex min-h-0 w-full max-w-42.5 flex-1 items-center justify-center">
                      <Image
                        src={item.image}
                        alt={t(item.key)}
                        fill
                        sizes="(max-width: 767px) 30vw, (max-width: 1023px) 22vw, 170px"
                        className="object-contain"
                        onError={(e) => {
                          (e.target as HTMLElement).style.opacity = "0";
                        }}
                      />
                    </div>

                    <div className="flex h-10.75 w-full max-w-50.75 shrink-0 flex-col items-center justify-center gap-(--spacing-space-4)">
                      <span className="w-full truncate text-center font-sans text-[18px] font-medium leading-[1.4] text-text-primary">
                        {t(item.key)}
                      </span>
                      <span className="w-full truncate text-center font-sans text-[13px] font-medium leading-[1.1] text-text-secondary">
                        {t("carsCount", { count: item.count })}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="mt-(--spacing-space-16) flex justify-center md:mt-0 lg:hidden">
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="flex h-(--spacing-dim-40) items-center justify-center rounded-(--radius-999) border border-border-default bg-background-primary px-(--spacing-space-24) font-sans text-(length:--text-body-small) font-medium text-text-primary transition hover:bg-background-secondary active:scale-95"
              >
                {isExpanded ? t("seeLess") : t("seeMore")}
              </button>
            </div>
          </>
        )}

        {/* Tab 2: City (6 columns) */}
        {activeTab === "city" && (
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 pt-2 sm:grid-cols-3 lg:grid-cols-6">
            {cityGroups.map((group, idx) => (
              <div
                key={`${group.title}-${idx}`}
                className="flex flex-col gap-3"
              >
                <h3 className="font-sans text-base font-semibold text-text-primary">
                  {group.title}
                </h3>
                <ul className="flex flex-col gap-2">
                  {group.cities.map((c) => (
                    <li key={`${c.slug}-${c.label}`}>
                      <Link
                        href={catalogPath(c.slug, {})}
                        className="font-sans text-sm text-text-secondary transition-colors hover:text-primary"
                      >
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Make (20 brand logos & names: 5 cols x 4 rows) */}
        {activeTab === "make" && (
          <div className="grid grid-cols-2 gap-x-6 gap-y-5 pt-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {FEATURED_MAKE_SLUGS.map((slug) => {
              const logo = BRAND_LOGOS[slug];
              const name = formatBrandName(slug);
              return (
                <Link
                  key={slug}
                  href={catalogPath(city, { q: slug })}
                  className="group flex items-center gap-3 rounded-lg py-1.5 transition-colors hover:text-primary"
                >
                  <div className="relative h-7 w-9 shrink-0">
                    {logo && (
                      <Image
                        src={logo}
                        alt={name}
                        fill
                        sizes="36px"
                        className="object-contain"
                      />
                    )}
                  </div>
                  <span className="truncate font-sans text-sm font-medium text-text-primary group-hover:text-primary">
                    {name}
                  </span>
                </Link>
              );
            })}
          </div>
        )}

        {/* Tab 4: Model (6 columns x 2 rows) */}
        {activeTab === "model" && (
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 pt-2 sm:grid-cols-3 lg:grid-cols-6">
            {modelGroups.map((group, idx) => (
              <div
                key={`${group.brand}-${idx}`}
                className="flex flex-col gap-3"
              >
                <h3 className="font-sans text-base font-semibold text-text-primary">
                  {group.brand}
                </h3>
                <ul className="flex flex-col gap-2">
                  {group.models.map((model) => (
                    <li key={model.query}>
                      <Link
                        href={catalogPath(city, { q: model.query })}
                        className="font-sans text-sm text-text-secondary transition-colors hover:text-primary"
                      >
                        {model.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* Tab 5: Budget (6 columns x 2 rows) */}
        {activeTab === "budget" && (
          <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3 lg:grid-cols-6">
            {budgetOptions.map((item, idx) => (
              <Link
                key={`${item.label}-${idx}`}
                href={catalogPath(city, { q: item.query })}
                className="flex items-center justify-center rounded-xl bg-background-secondary px-4 py-4 text-center font-sans text-sm font-medium text-text-primary transition hover:opacity-85"
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </section>
    </LayoutWrapper>
  );
}
