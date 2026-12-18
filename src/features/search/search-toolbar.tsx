"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";

import {
  searchQueryKey,
  type VehicleSearchQuery,
} from "@/domain/catalog/params";
import type {
  MakeOption,
  ModelOption,
  SearchSort,
} from "@/domain/catalog/types";
import { catalogPath } from "@/domain/routing/rent-paths";
import { Link, useRouter } from "@/i18n/navigation";
import { FilterSidebar } from "@/features/search/filter-sidebar";
import { SearchPanel } from "@/features/search/search-panel";
import LayoutWrapper from "@/components/layout/LayoutWrapper";

interface SearchToolbarProps {
  country: string;
  city: string;
  cityName: string;
  query: VehicleSearchQuery;
  makes: MakeOption[];
  models: ModelOption[];
  resultCount?: number;
  filterDrawerContent?: ReactNode;
  basePath?: string;
}

const SORT_OPTIONS: Array<{
  value: SearchSort;
  labelKey: "sortRecommended" | "sortPriceAsc" | "sortPriceDesc";
}> = [
  { value: "recommended", labelKey: "sortRecommended" },
  { value: "price_asc", labelKey: "sortPriceAsc" },
  { value: "price_desc", labelKey: "sortPriceDesc" },
];

function buildBasePathUrl(
  basePath: string,
  nextQuery: Partial<VehicleSearchQuery>,
): string {
  const params = new URLSearchParams();
  if (nextQuery.q) params.set("q", nextQuery.q);
  if (nextQuery.make) params.set("make", nextQuery.make);
  if (nextQuery.model) params.set("model", nextQuery.model);
  if (nextQuery.bodyType) params.set("bodyType", nextQuery.bodyType);
  if (nextQuery.deposit) params.set("deposit", nextQuery.deposit);
  if (nextQuery.term) params.set("term", nextQuery.term);
  if (nextQuery.pickup) params.set("pickup", nextQuery.pickup);
  if (nextQuery.seats) params.set("seats", String(nextQuery.seats));
  if (nextQuery.sort && nextQuery.sort !== "recommended") {
    params.set("sort", nextQuery.sort);
  }
  if (nextQuery.page && nextQuery.page > 1) {
    params.set("page", String(nextQuery.page));
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

function FiltersButton({
  label,
  chipCount,
  onClick,
}: {
  label: string;
  chipCount: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-white px-4 text-sm font-medium text-text-primary transition-opacity hover:opacity-90"
    >
      <SlidersHorizontal className="size-4 shrink-0" />
      <span>{label}</span>
      {chipCount > 0 ? (
        <span className="grid size-5 place-items-center rounded-full bg-background-section text-[11px] font-semibold text-text-inverse">
          {chipCount}
        </span>
      ) : null}
    </button>
  );
}

function SortControl({
  currentSort,
  onSelect,
  label,
  selectedLabel,
  options,
}: {
  currentSort: SearchSort;
  onSelect: (value: SearchSort) => void;
  label: string;
  selectedLabel: string;
  options: Array<{ value: SearchSort; label: string }>;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div ref={ref} className="relative flex shrink-0 items-center gap-2">
      <span className="text-[14px] font-medium leading-normal text-text-inverse/80 whitespace-nowrap md:text-[16px]">
        {label}
      </span>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex cursor-pointer items-center gap-2 rounded-(--radius-8) text-[14px] font-medium leading-normal text-text-inverse transition-colors focus-visible:outline-2 focus-visible:outline-ring md:text-[16px]"
      >
        <span>{selectedLabel}</span>
        <ChevronDown
          className={`size-4 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open ? (
        <ul
          role="listbox"
          className="absolute inset-e-0 top-full z-50 mt-2 min-w-52.5 overflow-hidden rounded-(--radius-12) border border-border-subtle bg-popover p-1.5 text-popover-foreground shadow-large"
        >
          {options.map((option) => {
            const isSelected = option.value === currentSort;
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(option.value);
                    setOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-(--radius-8) px-3 py-2 text-start text-sm font-medium transition-colors ${
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "text-text-primary hover:bg-background-secondary"
                  }`}
                >
                  <span>{option.label}</span>
                  {isSelected ? <Check className="size-4 shrink-0" /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

export function SearchToolbar({
  country,
  city,
  cityName,
  query,
  makes,
  models,
  resultCount,
  filterDrawerContent,
  basePath,
}: SearchToolbarProps) {
  const router = useRouter();
  const bodyLabels = useTranslations("BodyTypes");
  const t = useTranslations("SearchToolbar");

  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  useEffect(() => {
    if (!isFilterDrawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFilterDrawerOpen]);

  function pushQuery(patch: Partial<VehicleSearchQuery>) {
    const nextQuery: VehicleSearchQuery = {
      ...query,
      ...patch,
      page: 1,
    };

    router.push(
      basePath
        ? buildBasePathUrl(basePath, nextQuery)
        : catalogPath(city, nextQuery),
    );
  }

  function clearAllFilters() {
    pushQuery({
      make: undefined,
      model: undefined,
      bodyType: undefined,
      deposit: undefined,
      term: undefined,
      pickup: undefined,
      seats: undefined,
      q: undefined,
    });
  }

  const filterLabel = t("filter");
  const closeFiltersLabel = t("closeFilters");

  const makeName = query.make
    ? (makes.find((m) => m.slug === query.make)?.name ?? query.make)
    : undefined;
  const modelName = query.model
    ? (models.find((m) => m.slug === query.model)?.name ?? query.model)
    : undefined;

  const chips: Array<{ key: string; label: string; onRemove: () => void }> = [];

  if (makeName) {
    chips.push({
      key: "make",
      label: makeName,
      onRemove: () => pushQuery({ make: undefined, model: undefined }),
    });
  }
  if (modelName) {
    chips.push({
      key: "model",
      label: modelName,
      onRemove: () => pushQuery({ model: undefined }),
    });
  }
  if (query.bodyType) {
    chips.push({
      key: "bodyType",
      label: bodyLabels(query.bodyType),
      onRemove: () => pushQuery({ bodyType: undefined }),
    });
  }
  if (query.deposit === "none") {
    chips.push({
      key: "deposit",
      label: t("zeroDeposit"),
      onRemove: () => pushQuery({ deposit: undefined }),
    });
  }
  if (query.pickup === "airport") {
    chips.push({
      key: "pickup",
      label: t("airportDelivery"),
      onRemove: () => pushQuery({ pickup: undefined }),
    });
  }
  if (query.seats) {
    chips.push({
      key: "seats",
      label: t("seatsCount", { count: query.seats }),
      onRemove: () => pushQuery({ seats: undefined }),
    });
  }
  if (query.q) {
    chips.push({
      key: "q",
      label: query.q,
      onRemove: () => pushQuery({ q: undefined }),
    });
  }

  const currentSort = query.sort ?? "recommended";
  const selectedSortOption =
    SORT_OPTIONS.find((opt) => opt.value === currentSort) ?? SORT_OPTIONS[0];
  const sortOptions = SORT_OPTIONS.map((option) => ({
    value: option.value,
    label: t(option.labelKey),
  }));

  const breadcrumbs = (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-text-inverse/70"
    >
      <Link href="/" className="transition-colors hover:text-text-inverse">
        {t("breadcrumbHome")}
      </Link>
      <ChevronRight className="size-3.5 shrink-0 opacity-60 rtl:rotate-180" />
      <Link
        href={catalogPath(city)}
        className="transition-colors hover:text-text-inverse"
      >
        {t("breadcrumbRent")}
      </Link>
      <ChevronRight className="size-3.5 shrink-0 opacity-60 rtl:rotate-180" />
      <span className="text-text-inverse">{cityName}</span>
    </nav>
  );

  const darkChips = chips.map((chip) => (
    <button
      key={chip.key}
      type="button"
      onClick={chip.onRemove}
      aria-label={t("removeFilter", { label: chip.label })}
      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-text-inverse/15 px-3.5 text-sm font-medium text-text-inverse transition-colors hover:bg-text-inverse/25"
    >
      <span>{chip.label}</span>
      <X className="size-3.5 shrink-0" />
    </button>
  ));

  const mobileQuickFilters: Array<{
    key: string;
    label: string;
    active: boolean;
    onToggle: () => void;
  }> = [
    {
      key: "suv",
      label: t("quickSuv"),
      active: query.bodyType === "suv",
      onToggle: () =>
        pushQuery({
          bodyType: query.bodyType === "suv" ? undefined : "suv",
        }),
    },
    {
      key: "sedan",
      label: t("quickSedan"),
      active: query.bodyType === "sedan",
      onToggle: () =>
        pushQuery({
          bodyType: query.bodyType === "sedan" ? undefined : "sedan",
        }),
    },
    {
      key: "deposit",
      label: t("quickNoDeposit"),
      active: query.deposit === "none",
      onToggle: () =>
        pushQuery({
          deposit: query.deposit === "none" ? undefined : "none",
        }),
    },
    {
      key: "delivery",
      label: t("quickFreeDelivery"),
      active: query.pickup === "airport",
      onToggle: () =>
        pushQuery({
          pickup: query.pickup === "airport" ? undefined : "airport",
        }),
    },
  ];

  const searchField = (keyPrefix: string) => (
    <SearchPanel
      key={`${keyPrefix}-${searchQueryKey(query)}`}
      variant="toolbar"
      country={country}
      city={city}
      initialQuery=""
      currentQuery={query}
      basePath={basePath}
    />
  );

  const resultsSortRow = (
    <div className="flex items-center justify-between gap-4">
      {typeof resultCount === "number" ? (
        <span className="text-[14px] font-medium leading-normal text-text-inverse/70 md:text-[16px]">
          {t("carsFound", { count: resultCount })}
        </span>
      ) : (
        <span />
      )}
      <SortControl
        currentSort={currentSort}
        onSelect={(value) => pushQuery({ sort: value })}
        label={t("sortBy")}
        selectedLabel={t(selectedSortOption.labelKey)}
        options={sortOptions}
      />
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-40 w-full">
        <div className="w-full bg-background-section text-text-inverse">
          <LayoutWrapper className="py-5 md:py-6 lg:flex lg:min-h-41.25 lg:flex-col lg:justify-between lg:gap-5">
            {/* Mobile 7100:23384 + Tablet 7100:23347 */}
            <div className="flex flex-col gap-4 md:gap-5 lg:hidden">
              <div className="flex flex-col gap-2">
                {breadcrumbs}
                <h1 className="text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-text-inverse md:text-[32px]">
                  {t("title", { city: cityName })}
                </h1>
              </div>

              <div className="w-full *:w-full *:max-w-none">
                {searchField("stacked")}
              </div>

              {/* Mobile — quick filter chips */}
              <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-0.5 scrollbar-none md:hidden [&::-webkit-scrollbar]:hidden">
                <FiltersButton
                  label={filterLabel}
                  chipCount={chips.length}
                  onClick={() => setIsFilterDrawerOpen(true)}
                />
                {mobileQuickFilters.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onToggle}
                    aria-pressed={chip.active}
                    className={`inline-flex h-9 shrink-0 cursor-pointer items-center rounded-full border px-3.5 text-sm font-medium transition-colors ${
                      chip.active
                        ? "border-text-inverse bg-text-inverse text-text-primary"
                        : "border-text-inverse/35 bg-transparent text-text-inverse hover:border-text-inverse/60"
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              {/* Tablet — applied filter chips */}
              <div className="hidden flex-wrap items-center gap-2.5 md:flex">
                <FiltersButton
                  label={filterLabel}
                  chipCount={chips.length}
                  onClick={() => setIsFilterDrawerOpen(true)}
                />
                {darkChips}
                {chips.length > 0 ? (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="cursor-pointer text-sm font-medium text-text-inverse underline underline-offset-4 transition-opacity hover:opacity-80"
                  >
                    {t("clearFilter")}
                  </button>
                ) : null}
              </div>

              {resultsSortRow}
            </div>

            {/* Desktop — Figma 7100:23310 */}
            <div className="hidden lg:flex lg:flex-1 lg:flex-col lg:justify-between lg:gap-5">
              <div className="flex items-start justify-between gap-8">
                <div className="flex min-w-0 flex-col gap-2">
                  {breadcrumbs}
                  <h1 className="text-[32px] font-semibold leading-[1.2] tracking-[-0.02em] text-text-inverse">
                    {t("title", { city: cityName })}
                  </h1>
                </div>
                <div className="w-101.5 shrink-0 *:w-full *:max-w-none">
                  {searchField("desktop")}
                </div>
              </div>

              <div className="flex items-center justify-between gap-6">
                <div className="flex min-w-0 flex-wrap items-center gap-3">
                  {chips.length > 0 ? (
                    <>
                      <span className="text-[16px] font-medium leading-normal text-text-inverse/80">
                        {t("filtersLabel")}
                      </span>
                      {darkChips}
                      <button
                        type="button"
                        onClick={clearAllFilters}
                        className="cursor-pointer text-[16px] font-medium leading-normal text-text-inverse underline underline-offset-4 transition-opacity hover:opacity-80"
                      >
                        {t("clearFilter")}
                      </button>
                    </>
                  ) : null}
                </div>

                <div className="flex shrink-0 items-center gap-6">
                  {typeof resultCount === "number" ? (
                    <span className="text-[16px] font-medium leading-normal text-text-inverse/70 whitespace-nowrap">
                      {t("carsFound", { count: resultCount })}
                    </span>
                  ) : null}
                  <SortControl
                    currentSort={currentSort}
                    onSelect={(value) => pushQuery({ sort: value })}
                    label={t("sortBy")}
                    selectedLabel={t(selectedSortOption.labelKey)}
                    options={sortOptions}
                  />
                </div>
              </div>
            </div>
          </LayoutWrapper>
        </div>
      </div>

      {isFilterDrawerOpen ? (
        /* Mobile full-width + tablet 60% (same as header sidebar) */
        <div
          role="dialog"
          aria-modal="true"
          aria-label={filterLabel}
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <button
            type="button"
            aria-label={closeFiltersLabel}
            onClick={() => setIsFilterDrawerOpen(false)}
            className="absolute inset-0 hidden bg-black/40 md:block"
          />
          <div className="relative z-10 flex h-full w-full flex-col bg-background-primary md:w-[60%] md:max-w-[60%] md:shadow-large">
            <div className="flex shrink-0 items-center justify-between border-b border-border-subtle px-4 py-3 md:px-6">
              <button
                type="button"
                aria-label={closeFiltersLabel}
                onClick={() => setIsFilterDrawerOpen(false)}
                className="grid size-10 cursor-pointer place-items-center rounded-full border border-border-default text-text-primary transition-colors hover:bg-primary/10 hover:text-primary"
              >
                <X className="size-5" />
              </button>
              <span className="text-base font-semibold text-text-primary">
                {filterLabel}
              </span>
              <button
                type="button"
                onClick={clearAllFilters}
                className="min-w-16 cursor-pointer px-1 text-end text-sm font-medium text-primary transition-opacity hover:opacity-80"
              >
                {t("clearAll")}
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 md:px-6 *:w-full *:max-w-none">
              {filterDrawerContent ?? (
                <FilterSidebar
                  city={city}
                  query={query}
                  makes={makes}
                  models={models}
                  variant="mobile"
                  basePath={basePath}
                  onApply={() => setIsFilterDrawerOpen(false)}
                />
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
