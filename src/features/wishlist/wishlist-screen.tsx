"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import LayoutWrapper from "@/components/layout/LayoutWrapper";
import { Button } from "@/components/ui/button";
import type { CurrencyCode } from "@/domain/currency/currencies";
import { ListingCard, type ListingCardModel } from "@/features/catalog/listing-card";
import { AccountSidebar, AccountTabs } from "@/features/account/account-nav";
import {
  readWishlistIds,
  subscribeWishlist,
} from "@/features/wishlist/wishlist-store";
import { Link } from "@/i18n/navigation";

export function WishlistScreen({
  browseHref,
  currency,
}: {
  browseHref: string;
  currency: CurrencyCode;
}) {
  const t = useTranslations("Wishlist");
  const profile = useTranslations("Profile");
  const locale = useLocale();
  const [savedIds, setSavedIds] = useState<string[] | null>(null);
  const [catalog, setCatalog] = useState<{
    locale: string;
    currency: CurrencyCode;
    items: Record<string, ListingCardModel>;
  }>({ locale, currency, items: {} });
  const [settledRequest, setSettledRequest] = useState<string | null>(null);

  const items =
    catalog.locale === locale && catalog.currency === currency
      ? catalog.items
      : {};
  const missingKey =
    savedIds?.filter((id) => !items[id]).join(",") ?? "";
  const requestKey = savedIds
    ? `${locale}:${currency}:${savedIds.join(",")}`
    : null;
  const loading =
    savedIds !== null &&
    missingKey.length > 0 &&
    settledRequest !== requestKey;

  useEffect(() => {
    const sync = () => setSavedIds(readWishlistIds());
    sync();
    return subscribeWishlist(sync);
  }, []);

  useEffect(() => {
    if (savedIds === null || requestKey === null || missingKey.length === 0) {
      return;
    }

    const controller = new AbortController();
    const params = new URLSearchParams({
      locale,
      ids: missingKey,
      currency,
    });

    fetch(`/api/v1/catalog/wishlist?${params.toString()}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("wishlist");
        const payload = (await response.json()) as {
          data?: { items?: ListingCardModel[] };
        };
        setCatalog((current) => {
          const base =
            current.locale === locale && current.currency === currency
              ? current.items
              : {};
          const next = { ...base };
          for (const item of payload.data?.items ?? []) next[item.id] = item;
          return { locale, currency, items: next };
        });
        setSettledRequest(requestKey);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setSettledRequest(requestKey);
      });

    return () => controller.abort();
  }, [currency, locale, missingKey, requestKey, savedIds]);

  const saved = savedIds
    ? savedIds.flatMap((id) => (items[id] ? [items[id]] : []))
    : [];
  const count = savedIds ? saved.length : 0;
  const showCards =
    savedIds !== null &&
    (savedIds.length === 0 || saved.length > 0 || !loading);

  return (
    <div className="w-full flex-1 bg-background-primary font-sans text-text-primary">
      <LayoutWrapper className="pt-3 pb-8 sm:pb-10 lg:pb-12">
        <nav aria-label={profile("breadcrumb")} className="text-body-small text-text-secondary">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-text-primary">
                {profile("breadcrumbHome")}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>{profile("breadcrumbAccount")}</li>
            <li aria-hidden="true">/</li>
            <li className="text-text-primary">{t("breadcrumbWishlist")}</li>
          </ol>
        </nav>

        <div className="mt-5 flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[32px] leading-[1.16] font-semibold tracking-[-0.02em] text-text-primary sm:text-[40px]">
              {t("title")}
            </h1>
            {showCards ? (
              <span className="inline-flex h-7 items-center rounded-full bg-primary-light px-3 text-body-small font-medium text-primary">
                {t("savedCount", { count })}
              </span>
            ) : null}
          </div>
          <p className="text-body text-text-secondary">{t("subtitle")}</p>
        </div>

        <AccountTabs
          current="wishlist"
          label={t("title")}
          profileLabel={profile("navProfile")}
          wishlistLabel={profile("navWishlist")}
        />

        <div className="mt-6 grid items-start gap-6 lg:mt-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-5 xl:grid-cols-[240px_minmax(0,1fr)] xl:gap-8">
          <AccountSidebar
            current="wishlist"
            label={t("title")}
            profileLabel={profile("navProfile")}
            wishlistLabel={profile("navWishlist")}
          />

          <div className="min-w-0">
            {!showCards ? (
              <div className="min-h-60 rounded-2xl border border-border-subtle bg-white shadow-small" />
            ) : saved.length === 0 ? (
              <div className="rounded-2xl border border-border-subtle bg-white px-6 py-12 text-center shadow-small">
                <h2 className="text-body-large font-semibold text-text-primary">
                  {t("emptyTitle")}
                </h2>
                <p className="mt-2 text-body text-text-secondary">{t("emptyBody")}</p>
                <Button asChild className="mt-6 h-11 px-5">
                  <Link href={browseHref}>{t("browseCars")}</Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
                {saved.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    variant="responsive"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </LayoutWrapper>
    </div>
  );
}
