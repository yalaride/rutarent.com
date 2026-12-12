"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ChevronDownIcon, SearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import LayoutWrapper from "@/components/layout/LayoutWrapper";

import { Link } from "@/i18n/navigation";
import { BRAND_LOGOS, formatBrandName } from "@/domain/catalog/brand-logos";
import { cn } from "cn";

export { BRAND_LOGOS };

export type NavLinkBadgeVariant = "hot" | "discount" | "save" | "new";

export type NavLinkItem = {
  label: string;
  href: string;
  badge?: string;
  badgeVariant?: NavLinkBadgeVariant;
};

export type HeaderNavModel = {
  rentLabel: string;
  brandsLabel: string;
  dealersLabel: string;
  columns: {
    title: string;
    links: NavLinkItem[];
    extra?: { title: string; links: NavLinkItem[] };
  }[];
  dealers: { title: string; links: NavLinkItem[] };
  brandsTitle: string;
  searchPlaceholder: string;
  emptyBrands: string;
  brands: { name: string; href: string; countLabel?: string; logo?: string }[];
  viewAllRentLabel?: string;
  viewAllRentHref?: string;
  brandsCountUnit?: string;
  brandsFooterText?: string;
  viewAllBrandsLabel?: string;
  viewAllBrandsHref?: string;
};

export function extractBrandSlug(brand: {
  name: string;
  href: string;
}): string {
  const makeMatch = brand.href.match(/[?&]make=([^&]+)/i);
  if (makeMatch?.[1]) {
    return decodeURIComponent(makeMatch[1]).toLowerCase();
  }
  return brand.name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function buildBrandHref(
  slug: string,
  sampleHref: string | undefined,
  fallbackBaseHref: string,
): string {
  if (sampleHref) {
    if (/[?&]make=[^&]*/i.test(sampleHref)) {
      return sampleHref.replace(
        /([?&]make=)[^&]*/i,
        `$1${encodeURIComponent(slug)}`,
      );
    }
    const cleanSample = sampleHref.split("?")[0] ?? "/";
    return `${cleanSample}?make=${encodeURIComponent(slug)}`;
  }

  const cleanBase = fallbackBaseHref.split("?")[0] || "/";
  return `${cleanBase}?make=${encodeURIComponent(slug)}`;
}

const triggerClass =
  "flex h-full items-center gap-1 text-body font-medium leading-[1.5] text-text-inverse/85 transition-colors hover:text-text-inverse group-data-[transparent=false]:text-text-primary group-data-[transparent=false]:hover:text-link in-data-[mega-menu-open=true]:text-text-primary in-data-[mega-menu-open=true]:hover:text-link";

export function DesktopMenus({ nav }: { nav: HeaderNavModel }) {
  const pathname = usePathname();
  const tBrands = useTranslations("Brands");
  const tHeaderNav = useTranslations("HeaderNav");

  const rootRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [open, setOpen] = useState<"rent" | "brands" | null>(null);
  const [query, setQuery] = useState("");
  const [path, setPath] = useState(pathname);
  const [menuWidth, setMenuWidth] = useState<number | null>(null);

  if (path !== pathname) {
    setPath(pathname);
    setOpen(null);
    setQuery("");
  }

  function cancelClose() {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  function show(next: "rent" | "brands" | null) {
    cancelClose();
    if (next) {
      setMenuWidth(document.documentElement.clientWidth);
    }
    setOpen(next);
    if (next !== "brands") {
      setQuery("");
    }
  }

  function scheduleClose() {
    cancelClose();
    closeTimerRef.current = setTimeout(() => {
      setOpen(null);
      setQuery("");
    }, 120);
  }

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const prevOverflowX = root.style.overflowX;

    if (open) {
      root.setAttribute("data-mega-menu-open", "true");
      root.style.overflowX = "clip";
    } else {
      root.removeAttribute("data-mega-menu-open");
    }

    return () => {
      root.removeAttribute("data-mega-menu-open");
      root.style.overflowX = prevOverflowX;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const close = () => {
      cancelClose();
      setOpen(null);
      setQuery("");
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    const onResize = () => {
      setMenuWidth(document.documentElement.clientWidth);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const baseRentHref =
    nav.viewAllRentHref ?? nav.columns[0]?.links[0]?.href?.split("?")[0] ?? "/";

  const allBrands = useMemo(() => {
    const seen = new Set<string>();
    const result: {
      slug: string;
      name: string;
      href: string;
      countLabel?: string;
      logo?: string;
    }[] = [];

    const getBrandName = (slug: string, fallback?: string) => {
      const key = slug.toLowerCase();
      if (tBrands.has(key as never)) {
        return tBrands(key as never);
      }
      return fallback || formatBrandName(key);
    };

    const sampleHref = nav.brands[0]?.href;

    for (const brand of nav.brands) {
      const slug = extractBrandSlug(brand);
      if (seen.has(slug)) continue;
      seen.add(slug);
      result.push({
        slug,
        name: getBrandName(slug, brand.name),
        href: brand.href,
        countLabel: brand.countLabel,
        logo: brand.logo ?? BRAND_LOGOS[slug],
      });
    }

    for (const [slug, logo] of Object.entries(BRAND_LOGOS)) {
      const normalized = slug.toLowerCase();
      if (seen.has(normalized)) continue;
      seen.add(normalized);
      result.push({
        slug: normalized,
        name: getBrandName(normalized),
        href: buildBrandHref(normalized, sampleHref, baseRentHref),
        logo,
      });
    }

    return result;
  }, [nav.brands, baseRentHref, tBrands]);

  const needle = query.trim().toLowerCase();
  const brands = needle
    ? allBrands.filter(
        (brand) =>
          brand.name.toLowerCase().includes(needle) ||
          brand.slug.includes(needle),
      )
    : allBrands;

  const extraSection =
    nav.columns.length < 4
      ? nav.columns.find((column) => column.extra)?.extra
      : undefined;

  const rentColumns: HeaderNavModel["columns"] =
    nav.columns.length < 4 &&
    (nav.dealers.links.length > 0 || Boolean(extraSection))
      ? [
          ...nav.columns.map((column) => ({
            title: column.title,
            links: column.links,
          })),
          {
            title: extraSection?.title ?? nav.dealers.title,
            links: [...nav.dealers.links, ...(extraSection?.links ?? [])],
          },
        ]
      : nav.columns;

  const brandsCountUnit = nav.brandsCountUnit ?? tHeaderNav("brandsCountUnit");

  return (
    <div
      ref={rootRef}
      className="flex h-full items-center gap-4 md:gap-6"
      onMouseEnter={cancelClose}
      onMouseLeave={scheduleClose}
    >
      <div
        className="flex h-full items-center"
        onMouseEnter={() => show("rent")}
      >
        <button
          type="button"
          aria-expanded={open === "rent"}
          aria-haspopup="true"
          className={cn(
            triggerClass,
            open === "rent" &&
              "text-primary group-data-[transparent=false]:text-primary in-data-[mega-menu-open=true]:text-primary",
          )}
          onClick={() => show(open === "rent" ? null : "rent")}
        >
          <span>{nav.rentLabel}</span>
          <ChevronDownIcon
            className={cn(
              "size-3.5 opacity-70 transition-transform",
              open === "rent" && "rotate-180",
            )}
            aria-hidden="true"
          />
        </button>
      </div>

      <div
        className="flex h-full items-center"
        onMouseEnter={() => show("brands")}
      >
        <button
          type="button"
          aria-expanded={open === "brands"}
          aria-haspopup="true"
          className={cn(
            triggerClass,
            open === "brands" &&
              "text-primary group-data-[transparent=false]:text-primary in-data-[mega-menu-open=true]:text-primary",
          )}
          onClick={() => show(open === "brands" ? null : "brands")}
        >
          <span>{nav.brandsLabel}</span>
          <ChevronDownIcon
            className={cn(
              "size-3.5 opacity-70 transition-transform",
              open === "brands" && "rotate-180",
            )}
            aria-hidden="true"
          />
        </button>
      </div>

      <Link
        href="/list-your-rental"
        prefetch={false}
        className={triggerClass}
        onMouseEnter={() => show(null)}
        onClick={() => show(null)}
      >
        {nav.dealersLabel}
      </Link>

      {/* Rent a Car Full-Width Mega Menu */}
      {open === "rent" ? (
        <div
          onMouseEnter={cancelClose}
          style={menuWidth ? { width: `${menuWidth}px` } : undefined}
          className="absolute top-full left-1/2 z-50 w-full -translate-x-1/2 overflow-x-hidden border-b border-border-subtle bg-background-primary text-text-primary shadow-[0px_24px_32px_-12px_#121A2924]"
        >
          <LayoutWrapper className="flex max-h-[calc(100dvh-6rem)] flex-col overflow-x-hidden overflow-y-auto py-6">
            <div
              className={cn(
                "grid gap-y-5",
                rentColumns.length >= 4
                  ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
                  : "grid-cols-1 sm:grid-cols-3",
              )}
            >
              {rentColumns.map((column, index) => (
                <Fragment key={column.title}>
                  <div
                    className={cn(
                      "min-w-0 px-2 sm:px-5",
                      index === 0 && "sm:ps-0",
                      rentColumns.length >= 4
                        ? cn(
                            index > 0 &&
                              "border-t border-border-subtle pt-4 sm:border-t-0 sm:pt-0 lg:border-s lg:border-border-subtle",
                            index % 2 === 1 &&
                              "sm:border-s sm:border-border-subtle",
                          )
                        : index > 0 &&
                            "border-t border-border-subtle pt-4 sm:border-t-0 sm:border-s sm:border-border-subtle sm:pt-0",
                    )}
                  >
                    <p className="px-3 text-body-small font-medium text-primary">
                      {column.title}
                    </p>
                    <ul className="mt-2 flex flex-col gap-0.5">
                      {column.links.map((link) => (
                        <li
                          key={`${link.href}-${link.label}`}
                          className="min-w-0"
                        >
                          <MenuLink item={link} onSelect={() => show(null)} />
                        </li>
                      ))}
                    </ul>

                    {index === 0 &&
                    nav.columns.length >= 4 &&
                    nav.dealers.links.length > 0 ? (
                      <div className="mt-4 border-t border-border-subtle pt-3.5">
                        <p className="px-3 text-body-small font-medium text-primary">
                          {nav.dealers.title}
                        </p>
                        <ul className="mt-1.5 flex flex-col gap-0.5">
                          {nav.dealers.links.map((link) => (
                            <li
                              key={`${link.href}-${link.label}`}
                              className="min-w-0"
                            >
                              <MenuLink
                                item={link}
                                onSelect={() => show(null)}
                              />
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {column.extra ? (
                      <div className="mt-4 border-t border-border-subtle pt-3.5">
                        <p className="px-3 text-body-small font-medium text-primary">
                          {column.extra.title}
                        </p>
                        <ul className="mt-1.5 flex flex-col gap-0.5">
                          {column.extra.links.map((link) => (
                            <li
                              key={`${link.href}-${link.label}`}
                              className="min-w-0"
                            >
                              <MenuLink
                                item={link}
                                onSelect={() => show(null)}
                              />
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>

                  {rentColumns.length >= 4 && index === 1 ? (
                    <div
                      aria-hidden="true"
                      className="hidden h-px bg-border-subtle sm:col-span-2 sm:mx-3 sm:block lg:hidden"
                    />
                  ) : null}
                </Fragment>
              ))}
            </div>
          </LayoutWrapper>
        </div>
      ) : null}

      {/* Car Brands Full-Width Mega Menu */}
      {open === "brands" ? (
        <div
          onMouseEnter={cancelClose}
          style={menuWidth ? { width: `${menuWidth}px` } : undefined}
          className="absolute top-full left-1/2 z-50 w-full -translate-x-1/2 overflow-x-hidden border-b border-border-subtle bg-background-primary text-text-primary shadow-[0px_24px_32px_-12px_#121A2924]"
        >
          <LayoutWrapper className="flex max-h-[calc(100dvh-6rem)] flex-col overflow-x-hidden py-6">
            <div className="flex shrink-0 flex-col items-stretch justify-between gap-3 pb-5 sm:flex-row sm:items-center sm:gap-4">
              <label className="relative flex h-11 w-full items-center gap-2 rounded-full border border-border-default bg-background-primary px-4 py-2 transition-colors focus-within:border-primary sm:max-w-[380px]">
                <SearchIcon
                  className="size-4 shrink-0 text-text-secondary"
                  aria-hidden="true"
                />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={nav.searchPlaceholder}
                  className="h-5 w-full bg-transparent text-body-small text-text-primary outline-none placeholder:text-text-secondary"
                />
              </label>

              <span className="text-body-small font-normal text-text-secondary">
                {brands.length} {brandsCountUnit}
              </span>
            </div>

            {brands.length === 0 ? (
              <p className="flex h-[200px] items-center justify-center px-6 text-body-small text-text-secondary sm:h-[260px]">
                {nav.emptyBrands}
              </p>
            ) : (
              <ul className="filter-scrollbar grid min-h-[180px] max-h-[260px] flex-1 content-start grid-cols-1 gap-x-4 gap-y-1.5 overflow-x-hidden overflow-y-auto pe-2 min-[420px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {brands.map((brand) => (
                  <li key={`${brand.slug}-${brand.href}`} className="min-w-0">
                    <Link
                      href={brand.href}
                      prefetch={false}
                      onClick={() => show(null)}
                      className="group/brand flex min-h-[38px] items-center gap-2.5 rounded-[8px] px-2.5 py-1.5 text-body-small font-normal text-text-primary transition-colors hover:bg-primary/10 hover:text-primary"
                    >
                      <span className="relative flex size-7 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-background-primary p-1.5">
                        {brand.logo ? (
                          <Image
                            src={brand.logo}
                            alt={brand.name}
                            width={16}
                            height={16}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <span className="text-[10px] font-bold leading-none text-text-secondary">
                            {brand.name.slice(0, 1).toUpperCase()}
                          </span>
                        )}
                      </span>
                      <span className="min-w-0 truncate">
                        {brand.name}
                        {brand.countLabel ? (
                          <span className="text-caption text-text-secondary group-hover/brand:text-primary/80">
                            {" "}
                            ({brand.countLabel})
                          </span>
                        ) : null}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </LayoutWrapper>
        </div>
      ) : null}
    </div>
  );
}

function getBadgeClasses(badge: string, variant?: NavLinkBadgeVariant): string {
  const resolved =
    variant ??
    (badge.toLowerCase().includes("hot") || badge.includes("رائج")
      ? "hot"
      : badge.toLowerCase().includes("new") || badge.includes("جديد")
        ? "new"
        : "discount");

  switch (resolved) {
    case "hot":
      return "bg-danger text-text-inverse";
    case "new":
      return "bg-primary text-text-inverse";
    case "save":
    case "discount":
    default:
      return "bg-success text-text-inverse";
  }
}

function MenuLink({
  item,
  onSelect,
}: {
  item: NavLinkItem;
  onSelect?: () => void;
}) {
  return (
    <Link
      href={item.href}
      prefetch={false}
      onClick={onSelect}
      className="flex min-h-[36px] w-full min-w-0 items-center justify-between gap-3 rounded-[8px] px-3 py-1.5 text-body-small font-normal leading-[1.4] text-text-primary transition-colors hover:bg-primary/10 hover:text-primary sm:text-[15px]"
    >
      <span className="truncate">{item.label}</span>
      {item.badge ? (
        <span
          className={cn(
            "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
            getBadgeClasses(item.badge, item.badgeVariant),
          )}
        >
          {item.badge}
        </span>
      ) : null}
    </Link>
  );
}
