import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { catalogPath } from "@/domain/routing/rent-paths";
import { isLocale } from "@/domain/geo/locales";
import { WishlistScreen } from "@/features/wishlist/wishlist-screen";
import { getDisplayCurrency } from "@/server/preferences/currency";
import { getPreferredMarket } from "@/server/preferences/market";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Wishlist" });
  return { title: { absolute: `${t("metaTitle")} · RutaRent` } };
}

export default function WishlistPage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="min-h-[50vh] bg-background-primary" />}>
      <WishlistContent params={params} />
    </Suspense>
  );
}

async function WishlistContent({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const market = await getPreferredMarket();
  if (!market) notFound();

  const currency = await getDisplayCurrency(market.currency);

  return (
    <WishlistScreen
      browseHref={catalogPath(market.city)}
      currency={currency}
    />
  );
}
