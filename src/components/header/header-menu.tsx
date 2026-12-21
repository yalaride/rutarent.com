"use client";

import { hasFlag } from "country-flag-icons";
import * as Flags from "country-flag-icons/react/3x2";
import { ChevronDownIcon, Settings2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  useEffect,
  useId,
  useState,
  useTransition,
  type ComponentType,
} from "react";

import type { CurrencyCode } from "@/domain/currency/currencies";
import { DEFAULT_LOCALE, type AppLocale } from "@/domain/geo/locales";
import { getCountry } from "@/domain/geo/markets";
import { cityRentPath } from "@/domain/routing/rent-paths";
import { CurrencySwitcher } from "@/features/shell/currency-switcher";
import { LocaleSwitcher } from "@/features/shell/locale-switcher";
import type { MarketGroup } from "@/features/shell/market-switcher";
import { setDisplayCurrency } from "@/features/preferences/set-currency";
import { setPreferredMarket } from "@/features/preferences/set-market";
import { useRouter, usePathname } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { InputField } from "@/components/ui/input";

export function HeaderMenu({
  locale,
  currency,
  groups,
  active,
}: {
  locale: AppLocale;
  currency: CurrencyCode;
  groups: MarketGroup[];
  active?: {
    country: string;
    city: string;
    placeName: string;
    scope: "city" | "country";
  };
}) {
  const t = useTranslations("Header");
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const regionInputId = useId();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);

  // Draft state (applied ONLY when clicking Save)
  const [draftLocale, setDraftLocale] = useState<AppLocale>(locale);
  const [draftCurrency, setDraftCurrency] = useState<CurrencyCode>(currency);
  const [draftRegion, setDraftRegion] = useState({
    country: active?.country ?? "",
    city: active?.city ?? "",
    placeName: active?.placeName ?? t("chooseCity"),
  });

  useEffect(() => {
    if (!regionOpen) {
      return;
    }
    document
      .getElementById("region-selected")
      ?.scrollIntoView({ block: "nearest" });
  }, [regionOpen, draftRegion.city, draftRegion.country]);

  function capitalOf(country: MarketGroup) {
    const slug = getCountry(country.code)?.capital;
    return (
      country.cities.find((city) => city.slug === slug) ?? country.cities[0]
    );
  }

  const countryCode = (
    draftRegion.country ||
    active?.country ||
    locale?.split("-")[0]?.toUpperCase()
  )?.toUpperCase();
  const FlagIcon =
    countryCode && hasFlag(countryCode)
      ? (
          Flags as Record<
            string,
            ComponentType<{ className?: string; title?: string }>
          >
        )[countryCode]
      : null;

  const handleSave = () => {
    startTransition(async () => {
      if (draftCurrency !== currency) {
        await setDisplayCurrency(draftCurrency);
      }

      const regionChanged =
        draftRegion.city !== "" &&
        (draftRegion.city !== (active?.city ?? "") ||
          draftRegion.country !== (active?.country ?? ""));

      if (regionChanged) {
        await setPreferredMarket(draftRegion.country, draftRegion.city);
        const prefix = draftLocale === DEFAULT_LOCALE ? "" : `/${draftLocale}`;
        // Full document load so the saved region is not served from the client cache.
        const destination = new URL(
          `${prefix}${cityRentPath(draftRegion.city)}`,
          window.location.origin,
        );
        window.location.assign(destination.href);
        return;
      }

      setDialogOpen(false);
      const currentPath = `${pathname}${window.location.search}`;
      if (draftLocale !== locale) {
        router.push(currentPath, { locale: draftLocale });
      } else {
        router.refresh();
      }
    });
  };

  return (
    <Dialog
      open={dialogOpen}
      onOpenChange={(open) => {
        setDialogOpen(open);
        if (open) {
          setDraftLocale(locale);
          setDraftCurrency(currency);
          setDraftRegion({
            country: active?.country ?? "",
            city: active?.city ?? "",
            placeName: active?.placeName ?? t("chooseCity"),
          });
        } else {
          setRegionOpen(false);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 gap-1.5 border-none bg-transparent px-0 text-body font-medium text-text-inverse hover:bg-white/10 hover:text-text-inverse group-data-[transparent=false]:text-text-primary group-data-[transparent=false]:hover:bg-primary/10 group-data-[transparent=false]:hover:text-primary in-data-[mega-menu-open=true]:text-text-primary in-data-[mega-menu-open=true]:hover:bg-primary/10 in-data-[mega-menu-open=true]:hover:text-primary lg:h-9 lg:gap-2 lg:px-2"
          aria-label={`${currency} - ${active?.placeName ?? t("menu")}`}
        >
          <span className="text-body font-medium leading-normal tracking-wide">
            {currency}
          </span>
          <span className="text-body leading-normal opacity-80">•</span>
          {FlagIcon ? (
            <FlagIcon
              className="h-4.5! w-6.75! shrink-0 rounded-xs shadow-xs"
              title={draftRegion.placeName}
            />
          ) : (
            <Settings2Icon className="size-5" />
          )}
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-sm rounded-3xl border-border-subtle bg-white p-6 shadow-2xl dark:bg-background-primary [&>button]:left-auto [&>button]:right-4 [&>button]:text-primary">
        <DialogHeader className="pb-2 text-center sm:text-center">
          <DialogTitle className="text-center text-lg font-semibold text-text-primary">
            {t("displaySettings")}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {t("settingsIntroBody")}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold leading-[1.3] text-text-primary">
            {t("settingsIntroTitle")}
          </h2>
          <p className="text-body-small leading-normal text-text-secondary">
            {t("settingsIntroBody")}
          </p>
        </div>

        <div className="flex flex-col gap-4 pt-1">
          {/* 1. Region */}
          <div className="relative">
            <InputField
              id={regionInputId}
              label={t("region")}
              type="text"
              readOnly
              role="combobox"
              aria-expanded={regionOpen}
              value={draftRegion.placeName}
              onClick={() => setRegionOpen((open) => !open)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setRegionOpen((open) => !open);
                }
              }}
              className={`cursor-pointer ${
                regionOpen
                  ? "relative z-30 border-primary ring-1 ring-primary"
                  : "relative z-10"
              }`}
              endAdornment={
                <ChevronDownIcon
                  className={`pointer-events-none size-4 text-text-secondary transition-transform duration-200 ${
                    regionOpen ? "rotate-180 text-primary" : ""
                  }`}
                />
              }
            />

            {/* Floating List */}
            {regionOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setRegionOpen(false)}
                />

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute inset-s-0 top-[calc(100%+6px)] z-50 max-h-56 w-full overflow-y-auto rounded-xl border border-border-default bg-white p-2 shadow-2xl dark:bg-background-primary"
                >
                  {groups.map((country) => (
                    <section key={country.code} className="mb-2 last:mb-0">
                      <button
                        type="button"
                        className="flex w-full cursor-pointer rounded-md px-2 py-1.5 text-start text-sm font-semibold text-text-primary transition-colors hover:bg-primary/10 hover:text-primary"
                        onClick={(event) => {
                          event.stopPropagation();
                          const capital = capitalOf(country);
                          if (!capital) {
                            return;
                          }
                          setDraftRegion({
                            country: country.code,
                            city: capital.slug,
                            placeName: capital.name,
                          });
                          setRegionOpen(false);
                        }}
                      >
                        {country.name}
                      </button>

                      <div className="grid gap-0.5 ps-3">
                        {country.cities.map((city) => {
                          const selected =
                            draftRegion.country === country.code &&
                            draftRegion.city === city.slug;

                          return (
                            <button
                              key={city.slug}
                              id={selected ? "region-selected" : undefined}
                              type="button"
                              aria-current={selected ? "true" : undefined}
                              className={`flex w-full cursor-pointer rounded-md px-2 py-1 text-start text-sm transition-colors hover:bg-primary/10 hover:text-primary ${
                                selected
                                  ? "bg-primary/10 font-semibold text-primary"
                                  : "text-text-secondary"
                              }`}
                              onClick={(event) => {
                                event.stopPropagation();
                                setDraftRegion({
                                  country: country.code,
                                  city: city.slug,
                                  placeName: city.name,
                                });
                                setRegionOpen(false);
                              }}
                            >
                              {city.name}
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* 2. Language */}
          <LocaleSwitcher
            locale={draftLocale}
            label={t("language")}
            onChange={(next) => setDraftLocale(next)}
          />

          {/* 3. Currency */}
          <CurrencySwitcher
            value={draftCurrency}
            label={t("currency")}
            onChange={(next) => setDraftCurrency(next)}
          />

          {/* Save Button */}
          <Button
            type="button"
            disabled={isPending}
            onClick={handleSave}
            className="mt-2 w-full cursor-pointer rounded-full bg-primary py-3 text-base font-medium text-white transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {t("save")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
