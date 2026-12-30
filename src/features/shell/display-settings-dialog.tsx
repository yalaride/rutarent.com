"use client";

import { ChevronDownIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useState, useTransition } from "react";

import type { CurrencyCode } from "@/domain/currency/currencies";
import { DEFAULT_LOCALE, type AppLocale } from "@/domain/geo/locales";
import { getCountry } from "@/domain/geo/markets";
import { cityRentPath } from "@/domain/routing/rent-paths";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { setDisplayCurrency } from "@/features/preferences/set-currency";
import { setPreferredMarket } from "@/features/preferences/set-market";
import { CurrencySwitcher } from "@/features/shell/currency-switcher";
import { LocaleSwitcher } from "@/features/shell/locale-switcher";
import type { MarketGroup } from "@/features/shell/market-group";
import { usePathname, useRouter } from "@/i18n/navigation";

type ActiveMarket = {
  country: string;
  city: string;
};

function capitalOf(country: MarketGroup) {
  const slug = getCountry(country.code)?.capital;
  return country.cities.find((city) => city.slug === slug) ?? country.cities[0];
}

function DisplaySettingsFields({
  locale,
  currency,
  groups,
  active,
  onOpenChange,
}: {
  locale: AppLocale;
  currency: CurrencyCode;
  groups: MarketGroup[];
  active?: ActiveMarket;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("Header");
  const router = useRouter();
  const pathname = usePathname();
  const regionInputId = useId();
  const [regionOpen, setRegionOpen] = useState(false);
  const [draftLocale, setDraftLocale] = useState<AppLocale>(locale);
  const [draftCurrency, setDraftCurrency] = useState<CurrencyCode>(currency);
  const [draftRegion, setDraftRegion] = useState({
    country: active?.country ?? "",
    city: active?.city ?? "",
  });
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!regionOpen) {
      return;
    }
    document
      .getElementById("region-selected")
      ?.scrollIntoView({ block: "nearest" });
  }, [regionOpen, draftRegion.city, draftRegion.country]);

  const regionLabel =
    groups.find((country) => country.code === draftRegion.country)?.name ??
    t("chooseCity");

  function chooseRegion(country: string, city: string) {
    setDraftRegion({ country, city });
    setRegionOpen(false);
  }

  function handleSave() {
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
        const onBlog = pathname === "/blog" || pathname.startsWith("/blog/");
        const countryChanged =
          draftRegion.country !== (active?.country ?? "");
        const nextPath = onBlog
          ? countryChanged
            ? "/blog"
            : `${pathname}${window.location.search}`
          : cityRentPath(draftRegion.city);
        const destination = new URL(
          `${prefix}${nextPath}`,
          window.location.origin,
        );
        window.location.assign(destination.href);
        return;
      }

      onOpenChange(false);
      const currentPath = `${pathname}${window.location.search}`;
      if (draftLocale !== locale) {
        router.push(currentPath, { locale: draftLocale });
      } else {
        router.refresh();
      }
    });
  }

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <DialogHeader className="gap-0 text-start">
          <DialogTitle className="text-start text-lg font-semibold text-text-primary">
            {t("displaySettings")}
          </DialogTitle>
        </DialogHeader>
        <DialogClose asChild>
          <button
            type="button"
            className="grid size-8 shrink-0 place-items-center rounded-full border border-border-default text-text-secondary transition-colors hover:bg-primary/10 hover:text-primary"
            aria-label={t("closeMenu")}
          >
            <XIcon className="size-4" aria-hidden />
          </button>
        </DialogClose>
      </div>

      <div className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold leading-[1.3] text-text-primary">
          {t("settingsIntroTitle")}
        </h2>
        <DialogDescription className="text-body-small leading-normal text-text-secondary">
          {t("settingsIntroBody")}
        </DialogDescription>
      </div>

      <div className="flex flex-col gap-4">
        <div className="relative">
          <Input
            id={regionInputId}
            type="text"
            readOnly
            role="combobox"
            aria-expanded={regionOpen}
            aria-label={t("region")}
            value={regionLabel}
            onClick={() => setRegionOpen((current) => !current)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setRegionOpen((current) => !current);
              }
            }}
            className={`cursor-pointer pe-9 pt-3.75 pb-2.75 text-sm ${
              regionOpen
                ? "relative z-30 border-primary ring-1 ring-primary"
                : "relative z-10"
            }`}
          />
          <Label
            htmlFor={regionInputId}
            className="pointer-events-none absolute -top-2.5 inset-s-3 z-30 bg-background-primary px-1.5 text-xs font-medium text-text-secondary"
          >
            {t("region")}
          </Label>
          <ChevronDownIcon
            className={`pointer-events-none absolute inset-e-3 top-[calc(50%+2px)] z-30 size-4 -translate-y-1/2 text-text-secondary transition-transform duration-200 ${
              regionOpen ? "rotate-180 text-primary" : ""
            }`}
          />

          {regionOpen ? (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setRegionOpen(false)}
              />
              <div className="absolute inset-s-0 top-[calc(100%+6px)] z-50 max-h-56 w-full overflow-y-auto rounded-xl border border-border-default bg-white p-2 shadow-2xl dark:bg-background-primary">
                {groups.map((country) => (
                  <section key={country.code} className="mb-2 last:mb-0">
                    <button
                      type="button"
                      className="flex w-full cursor-pointer rounded-md px-2 py-1.5 text-start text-sm font-semibold text-text-primary transition-colors hover:bg-primary/10 hover:text-primary"
                      onClick={() => {
                        const capital = capitalOf(country);
                        if (!capital) {
                          return;
                        }
                        chooseRegion(country.code, capital.slug);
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
                            onClick={() => {
                              chooseRegion(country.code, city.slug);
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
          ) : null}
        </div>

        <LocaleSwitcher
          locale={draftLocale}
          label={t("language")}
          onChange={setDraftLocale}
        />
        <CurrencySwitcher
          value={draftCurrency}
          label={t("currency")}
          onChange={setDraftCurrency}
        />

        <Button
          type="button"
          disabled={pending}
          onClick={handleSave}
          className="h-12 w-full rounded-full bg-primary text-base font-medium text-white hover:bg-primary/90"
        >
          {t("save")}
        </Button>
      </div>
    </>
  );
}

export function DisplaySettingsDialog({
  open,
  onOpenChange,
  locale,
  currency,
  groups,
  active,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: AppLocale;
  currency: CurrencyCode;
  groups: MarketGroup[];
  active?: ActiveMarket;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="w-[calc(100%-2rem)] max-w-121.25 gap-9 rounded-16 border-border-subtle bg-white p-6 shadow-2xl sm:max-w-121.25 dark:bg-background-primary"
      >
        {open ? (
          <DisplaySettingsFields
            key={`${locale}-${currency}-${active?.country ?? ""}-${active?.city ?? ""}`}
            locale={locale}
            currency={currency}
            groups={groups}
            active={active}
            onOpenChange={onOpenChange}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
