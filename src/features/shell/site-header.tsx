import { Suspense } from "react";
import { UserRoundIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import type { AppLocale } from "@/domain/geo/locales";
import { getMarket, localize, type Market } from "@/domain/geo/markets";
import { HeaderMenu } from "@/components/header/header-menu";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { HeaderNav } from "@/features/shell/header-nav";
import { HeaderShell, HeaderShellFromUrl } from "@/features/shell/header-shell";
import {
  HEADER_FG,
  HEADER_FG_HOVER,
  HEADER_NAV_FALLBACK,
} from "@/features/shell/header-tone";
import type { MarketGroup } from "@/features/shell/market-group";
import { MobileAccountSheet } from "@/features/shell/mobile-account-sheet";
import { SiteLogo } from "@/features/shell/site-logo";
import { Link } from "@/i18n/navigation";
import { site } from "@/lib/config/site";
import { getDisplayCurrency } from "@/server/preferences/currency";
import { readStoredMarket } from "@/server/preferences/market";
import { listMarketReference } from "@/server/reference/repository";

async function Preferences({
  locale,
  pageMarket,
  scope,
  groups,
}: {
  locale: AppLocale;
  pageMarket?: Market;
  scope: "city" | "country";
  groups: MarketGroup[];
}) {
  const t = await getTranslations({ locale, namespace: "Header" });
  const chosen = await readStoredMarket();
  const market =
    chosen ?? pageMarket ?? getMarket(site.defaultCountry, site.defaultCity);
  const currency = await getDisplayCurrency(market?.currency ?? "AED");

  const active = market
    ? {
        country: market.country,
        city: market.city,
        placeName:
          !chosen && scope === "country"
            ? localize(market.countryNames, locale)
            : localize(market.cityNames, locale),
      }
    : undefined;

  return (
    <div className="flex items-center gap-3 md:gap-5">
      <div data-header-preferences className="hidden md:block">
        <HeaderMenu
          key={`${locale}-${currency}-${active?.country ?? ""}-${active?.city ?? ""}`}
          locale={locale}
          currency={currency}
          groups={groups}
          active={active}
        />
      </div>

      <MobileAccountSheet
        locale={locale}
        currency={currency}
        groups={groups}
        active={active}
      />

      <Button
        asChild
        variant="ghost"
        size="sm"
        className={`hidden border-none bg-transparent lg:inline-flex lg:h-9 lg:gap-2 lg:px-2 ${HEADER_FG} ${HEADER_FG_HOVER}`}
      >
        <Link href="/profile" className="flex items-center justify-center gap-2">
          <UserRoundIcon className="size-6 shrink-0" aria-hidden />
          <span className="whitespace-nowrap">{t("signIn")}</span>
        </Link>
      </Button>
    </div>
  );
}

export async function SiteHeader({
  locale,
  market,
  scope = "city",
  hasSearchFilters = false,
}: {
  locale: AppLocale;
  market?: Market;
  scope?: "city" | "country";
  hasSearchFilters?: boolean;
}) {
  const t = await getTranslations({ locale, namespace: "Header" });
  const countries = await listMarketReference();
  const groups: MarketGroup[] = countries.map((country) => ({
    code: country.code,
    name: localize(country.names, locale),
    cities: country.cities.map((city) => ({
      slug: city.slug,
      name: localize(city.names, locale),
    })),
  }));
  const regionSlugs = countries.flatMap((country) =>
    country.cities.map((city) => city.slug),
  );

  const chrome = (
    <div className="relative flex h-20 w-full items-stretch justify-between gap-4">
      <div className="flex min-w-0 items-stretch gap-3 lg:gap-8">
        <Link
          href="/"
          prefetch={false}
          dir="ltr"
          aria-label="RutaRent"
          className="flex shrink-0 items-center self-center transition-opacity hover:opacity-90"
        >
          <SiteLogo />
        </Link>

        <nav className="hidden h-full self-stretch lg:flex">
          <Suspense
            fallback={
              <div className={HEADER_NAV_FALLBACK}>
                <span>{t("rentCar")}</span>
                <span>{t("carBrands")}</span>
                <span>{t("dealers")}</span>
              </div>
            }
          >
            <HeaderNav locale={locale} pageMarket={market} />
          </Suspense>
        </nav>
      </div>

      <div className="ms-auto flex shrink-0 items-center gap-3 self-center">
        <Suspense
          fallback={<Skeleton className="h-8 w-28 shrink-0 bg-white/20" />}
        >
          <Preferences
            locale={locale}
            pageMarket={market}
            scope={scope}
            groups={groups}
          />
        </Suspense>
      </div>
    </div>
  );

  return (
    <Suspense
      fallback={
        <HeaderShell
          regionSlugs={regionSlugs}
          hasSearchFilters={hasSearchFilters}
        >
          {chrome}
        </HeaderShell>
      }
    >
      <HeaderShellFromUrl regionSlugs={regionSlugs}>{chrome}</HeaderShellFromUrl>
    </Suspense>
  );
}
