"use client";

import { hasFlag } from "country-flag-icons";
import * as Flags from "country-flag-icons/react/3x2";
import { ChevronRightIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition, type ComponentType } from "react";

import type { CurrencyCode } from "@/domain/currency/currencies";
import { LOCALE_NAMES, type AppLocale } from "@/domain/geo/locales";
import LayoutWrapper from "@/components/layout/LayoutWrapper";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { setDisplayCurrency } from "@/features/preferences/set-currency";
import { CurrencySwitcher } from "@/features/shell/currency-switcher";
import { LocaleSwitcher } from "@/features/shell/locale-switcher";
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

export function MobileAccountSheet({
  locale,
  currency,
  active,
}: {
  locale: AppLocale;
  currency: CurrencyCode;
  active?: ActiveMarket;
}) {
  const t = useTranslations("Header");
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draftLocale, setDraftLocale] = useState(locale);
  const [draftCurrency, setDraftCurrency] = useState(currency);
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

  function openSettings() {
    setDraftLocale(locale);
    setDraftCurrency(currency);
    setSettingsOpen(true);
  }

  function saveSettings() {
    startTransition(async () => {
      if (draftCurrency !== currency) {
        await setDisplayCurrency(draftCurrency);
      }
      setSettingsOpen(false);
      setOpen(false);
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
        if (!next) setSettingsOpen(false);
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
        <SheetTitle className="sr-only">{t("menu")}</SheetTitle>

        <div className="relative flex h-full flex-col">
          <header className="shrink-0 border-b border-border-subtle pt-3">
            <LayoutWrapper>
              <div className="flex h-20 items-center justify-between">
                <Link
                  href="/"
                  prefetch={false}
                  dir="ltr"
                  className={BRAND_CLASS}
                  onClick={() => setOpen(false)}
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
                  href="/auth/signin"
                  onClick={() => setOpen(false)}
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

                  <button
                    type="button"
                    className={`${ROW_CLASS} md:hidden`}
                    onClick={openSettings}
                  >
                    <span className="flex min-w-0 items-center gap-2">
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
                    <ChevronRightIcon className="size-5 shrink-0 rtl:rotate-180" />
                  </button>

                  <SheetClose asChild>
                    <Link href="/auth/signin" className={ROW_CLASS}>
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
              <div className="shrink-0 border-b border-border-subtle bg-background-secondary pt-3">
                <LayoutWrapper>
                  <button
                    type="button"
                    className="flex h-20 w-full items-center gap-3 text-body-large font-medium text-text-primary"
                    onClick={() => setSettingsOpen(false)}
                  >
                    <ChevronRightIcon
                      className="size-5 rotate-180 rtl:rotate-0"
                      aria-hidden
                    />
                    {t("displaySettings")}
                  </button>
                </LayoutWrapper>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto">
                <LayoutWrapper className="flex flex-col gap-4 py-4">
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
                </LayoutWrapper>
              </div>
            </div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
