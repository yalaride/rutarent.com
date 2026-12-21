"use client";

import { hasFlag } from "country-flag-icons";
import * as Flags from "country-flag-icons/react/3x2";
import { ChevronDownIcon, ChevronRightIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  useEffect,
  useId,
  useState,
  useTransition,
  type ComponentType,
} from "react";

import type { CurrencyCode } from "@/domain/currency/currencies";
import { DEFAULT_LOCALE, LOCALE_NAMES, type AppLocale } from "@/domain/geo/locales";
import { getCountry } from "@/domain/geo/markets";
import { cityRentPath } from "@/domain/routing/rent-paths";
import LayoutWrapper from "@/components/layout/LayoutWrapper";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { setDisplayCurrency } from "@/features/preferences/set-currency";
import { setPreferredMarket } from "@/features/preferences/set-market";
import { CurrencySwitcher } from "@/features/shell/currency-switcher";
import { LocaleSwitcher } from "@/features/shell/locale-switcher";
import type { MarketGroup } from "@/features/shell/market-switcher";
import { Link, usePathname, useRouter } from "@/i18n/navigation";

type ActiveMarket = {
  country: string;
  city: string;
  placeName: string;
};

const SHEET_CLASS =
  "gap-0 overflow-hidden border-0 bg-background-primary p-0 text-text-primary duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] w-full! max-w-none! md:w-[60%]! md:max-w-[60%]! data-[side=left]:border-0 data-[side=left]:sm:max-w-none data-[side=left]:data-open:slide-in-from-left-full data-[side=left]:data-closed:slide-out-to-left-full data-[side=right]:border-0 data-[side=right]:sm:max-w-none data-[side=right]:data-open:slide-in-from-right-full data-[side=right]:data-closed:slide-out-to-right-full";

const OVERLAY_CLASS =
  "duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]";

const ROW_CLASS =
  "flex min-h-[57px] w-full items-center justify-between border-b border-border-subtle text-start text-body-large font-medium leading-[1.4] text-text-primary transition-colors hover:bg-primary/10 hover:text-primary";

const BRAND_CLASS =
  "flex items-center text-[length:clamp(28px,3.5vw+14px,36px)] font-semibold leading-[1.2] tracking-[-0.02em] text-text-primary no-underline";

function capitalOf(country: MarketGroup) {
  const slug = getCountry(country.code)?.capital;
  return country.cities.find((city) => city.slug === slug) ?? country.cities[0];
}

export function MobileAccountSheet({
  locale,
  currency,
  groups,
  active,
}: {
  locale: AppLocale;
  currency: CurrencyCode;
  groups: MarketGroup[];
  active?: ActiveMarket;
}) {
  const t = useTranslations("Header");
  const router = useRouter();
  const pathname = usePathname();
  const regionInputId = useId();
  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);
  const [draftLocale, setDraftLocale] = useState(locale);
  const [draftCurrency, setDraftCurrency] = useState(currency);
  const [draftRegion, setDraftRegion] = useState({
    country: active?.country ?? "",
    city: active?.city ?? "",
    placeName: active?.placeName ?? t("chooseCity"),
  });
  const [pending, startTransition] = useTransition();

  const side = locale === "ar" ? "right" : "left";
  const countryCode = (active?.country || "US").toUpperCase();
  const FlagIcon =
    countryCode && hasFlag(countryCode)
      ? (
          Flags as Record<
            string,
            ComponentType<{ className?: string; title?: string }>
          >
        )[countryCode]
      : null;
  const regionLabel =
    groups.find((country) => country.code === draftRegion.country)?.name ??
    draftRegion.placeName;

  useEffect(() => {
    if (!regionOpen) {
      return;
    }
    document
      .getElementById("mobile-region-selected")
      ?.scrollIntoView({ block: "nearest" });
  }, [regionOpen, draftRegion.city, draftRegion.country]);

  function openSettings() {
    setDraftLocale(locale);
    setDraftCurrency(currency);
    setDraftRegion({
      country: active?.country ?? "",
      city: active?.city ?? "",
      placeName: active?.placeName ?? t("chooseCity"),
    });
    setRegionOpen(false);
    setSettingsOpen(true);
  }

  function closeSheet() {
    setOpen(false);
    setSettingsOpen(false);
    setRegionOpen(false);
  }

  function saveSettings() {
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
        const destination = new URL(
          `${prefix}${cityRentPath(draftRegion.city)}`,
          window.location.origin,
        );
        window.location.assign(destination.href);
        return;
      }

      closeSheet();
      const currentPath = `${pathname}${window.location.search}`;
      if (draftLocale !== locale) {
        router.push(currentPath, { locale: draftLocale });
      } else {
        router.refresh();
      }
    });
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setSettingsOpen(false);
          setRegionOpen(false);
        }
      }}
    >
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-9 border-none bg-transparent p-0 hover:bg-transparent lg:hidden"
          aria-label={t("signIn")}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- static header icon */}
          <img
            src="/icons/Frame.svg"
            alt=""
            width={36}
            height={36}
            className="size-9 md:brightness-0 md:invert group-data-[transparent=false]:md:brightness-100 group-data-[transparent=false]:md:invert-0"
          />
        </Button>
      </SheetTrigger>

      <SheetContent
        side={side}
        showCloseButton={false}
        className={SHEET_CLASS}
        overlayClassName={OVERLAY_CLASS}
      >
        <SheetTitle className="sr-only">
          {settingsOpen ? t("displaySettings") : t("menu")}
        </SheetTitle>

        <div className="relative flex h-full flex-col">
          <header className="shrink-0 border-b border-border-subtle pt-3">
            <LayoutWrapper>
              <div className="flex h-20 items-center justify-between">
                <Link
                  href="/"
                  prefetch={false}
                  dir="ltr"
                  className={BRAND_CLASS}
                  onClick={closeSheet}
                >
                  <span>Ruta</span>
                  <span className="text-primary">Rent</span>
                </Link>
                <SheetClose asChild>
                  <button
                    type="button"
                    className="grid size-10 place-items-center rounded-full border border-border-default transition-colors hover:bg-primary/10 hover:text-primary"
                    aria-label={t("closeMenu")}
                  >
                    <XIcon className="size-5" aria-hidden />
                  </button>
                </SheetClose>
              </div>
            </LayoutWrapper>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto pt-4">
            <LayoutWrapper>
              <div className="flex w-full flex-col gap-3">
                <Link
                  href="/profile"
                  onClick={closeSheet}
                  className="flex h-22 w-full shrink-0 items-center gap-3 rounded-2xl bg-[#162543] p-4 no-underline"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element -- static avatar icon */}
                    <img
                      src="/icons/Frame.svg"
                      alt=""
                      width={24}
                      height={24}
                      className="size-6"
                    />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-body font-semibold text-white">
                      {t("welcomeGuest")}
                    </span>
                    <span className="text-body-small font-medium text-white">
                      {t("signIn")}
                    </span>
                  </span>
                </Link>

                <nav className="flex flex-col">
                  <SheetClose asChild>
                    <Link href="/" className={ROW_CLASS}>
                      {t("rentCar")}
                      <ChevronRightIcon className="size-5 shrink-0 rtl:rotate-180" />
                    </Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <Link href="/list-your-rental" className={ROW_CLASS}>
                      {t("forDealer")}
                      <ChevronRightIcon className="size-5 shrink-0 rtl:rotate-180" />
                    </Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <Link href="/list-your-rental" className={ROW_CLASS}>
                      {t("listYourCar")}
                      <ChevronRightIcon className="size-5 shrink-0 rtl:rotate-180" />
                    </Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <Link href="/about-us" className={ROW_CLASS}>
                      {t("aboutUs")}
                      <ChevronRightIcon className="size-5 shrink-0 rtl:rotate-180" />
                    </Link>
                  </SheetClose>

                  <button
                    type="button"
                    className={`${ROW_CLASS} md:hidden`}
                    onClick={openSettings}
                  >
                    <span className="flex min-w-0 flex-col items-start gap-0.5 py-2">
                      <span>{t("displaySettings")}</span>
                      <span className="flex min-w-0 items-center gap-2 text-body-small font-medium text-text-secondary">
                        <span className="truncate">
                          {LOCALE_NAMES[locale]} · {currency}
                        </span>
                        {FlagIcon ? (
                          <FlagIcon
                            className="h-3.5 w-5 shrink-0 rounded-xs"
                            title={active?.placeName}
                          />
                        ) : null}
                      </span>
                    </span>
                    <ChevronRightIcon className="size-5 shrink-0 rtl:rotate-180" />
                  </button>

                  <SheetClose asChild>
                    <Link href="/profile" className={ROW_CLASS}>
                      {t("myProfile")}
                      <ChevronRightIcon className="size-5 shrink-0 rtl:rotate-180" />
                    </Link>
                  </SheetClose>
                </nav>
              </div>
            </LayoutWrapper>
          </div>

          {settingsOpen ? (
            <div className="absolute inset-0 z-10 flex flex-col bg-background-primary">
              <div className="shrink-0 border-b border-border-subtle pt-3">
                <LayoutWrapper>
                  <div className="flex h-20 items-center justify-between gap-3">
                    <p className="text-body-large font-semibold text-text-primary">
                      {t("displaySettings")}
                    </p>
                    <button
                      type="button"
                      className="grid size-10 place-items-center rounded-full border border-border-default text-primary transition-colors hover:bg-primary/10"
                      aria-label={t("closeMenu")}
                      onClick={closeSheet}
                    >
                      <XIcon className="size-5" aria-hidden />
                    </button>
                  </div>
                </LayoutWrapper>
              </div>

              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                <LayoutWrapper className="shrink-0 py-5">
                  <div className="flex flex-col gap-2">
                    <h2 className="text-lg font-semibold leading-[1.3] text-text-primary">
                      {t("settingsIntroTitle")}
                    </h2>
                    <p className="text-body-small leading-normal text-text-secondary">
                      {t("settingsIntroBody")}
                    </p>
                  </div>
                </LayoutWrapper>

                <LayoutWrapper className="mt-auto shrink-0 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                  <div className="flex flex-col gap-4">
                    <div className="relative">
                      <InputField
                        id={regionInputId}
                        label={t("region")}
                        type="text"
                        readOnly
                        role="combobox"
                        aria-expanded={regionOpen}
                        value={regionLabel}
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
                      {regionOpen ? (
                        <>
                          <div
                            className="fixed inset-0 z-40"
                            onClick={() => setRegionOpen(false)}
                          />
                          <div
                            onClick={(event) => event.stopPropagation()}
                            className="absolute inset-s-0 bottom-[calc(100%+14px)] z-50 max-h-56 w-full overflow-y-auto rounded-xl border border-border-default bg-white p-2 shadow-2xl dark:bg-background-primary"
                          >
                            {groups.map((country) => (
                              <section
                                key={country.code}
                                className="mb-2 last:mb-0"
                              >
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
                                      placeName: country.name,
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
                                        id={
                                          selected
                                            ? "mobile-region-selected"
                                            : undefined
                                        }
                                        type="button"
                                        aria-current={
                                          selected ? "true" : undefined
                                        }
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
                                            placeName: country.name,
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
                      onClick={saveSettings}
                      className="mt-2 h-12 w-full rounded-full bg-primary text-base font-medium text-white hover:bg-primary/90"
                    >
                      {t("save")}
                    </Button>
                  </div>
                </LayoutWrapper>
              </div>
            </div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
