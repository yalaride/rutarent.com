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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import type { MarketGroup } from "@/features/shell/market-group";
import { SiteLogo } from "@/features/shell/site-logo";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { homeForRole } from "@/lib/auth/config";
import { loadSession } from "@/lib/auth/session";
import { signOut } from "@/lib/auth/sign-out";
import { startSignIn } from "@/lib/auth/start";
import { accountRole, signedInUser, type SignedInUser } from "@/lib/auth/token";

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

const SIGN_IN_ICON_CLASS =
  "size-9 brightness-0 md:group-data-[transparent=true]:invert md:group-data-[transparent=true]:in-data-[mega-menu-open=true]:invert-0 group-data-[hero-tone=dark]:invert group-data-[hero-tone=dark]:in-data-[mega-menu-open=true]:invert-0";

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
  const [draftLocale, setDraftLocale] = useState<AppLocale>(locale);
  const [draftCurrency, setDraftCurrency] = useState<CurrencyCode>(currency);
  const [draftRegion, setDraftRegion] = useState({
    country: active?.country ?? "",
    city: active?.city ?? "",
  });
  const [pending, startTransition] = useTransition();
  const [user, setUser] = useState<SignedInUser | null>(null);
  const [signingOut, setSigningOut] = useState(false);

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
    t("chooseCity");

  useEffect(() => {
    let cancelled = false;
    loadSession().then((session) => {
      if (cancelled || !session) return;
      const leave = homeForRole(accountRole(session.accessToken));
      if (leave) {
        window.location.replace(leave);
        return;
      }
      setUser(signedInUser(session));
    });
    return () => {
      cancelled = true;
    };
  }, []);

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
    });
    setRegionOpen(false);
    setSettingsOpen(true);
  }

  function closeSheet() {
    setOpen(false);
    setSettingsOpen(false);
    setRegionOpen(false);
  }

  function chooseRegion(country: string, city: string) {
    setDraftRegion({ country, city });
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
            className={SIGN_IN_ICON_CLASS}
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
                  aria-label="RutaRent"
                  className="flex items-center"
                  onClick={closeSheet}
                >
                  <SiteLogo variant="light" />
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
                {user ? (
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
                      <span className="truncate text-body font-semibold text-white">
                        {user.displayName || t("myProfile")}
                      </span>
                      <span className="text-body-small font-medium text-white">
                        {t("myProfile")}
                      </span>
                    </span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      closeSheet();
                      void startSignIn(
                        `${window.location.pathname}${window.location.search}`,
                      );
                    }}
                    className="flex h-22 w-full shrink-0 items-center gap-3 rounded-2xl bg-[#162543] p-4 text-start"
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
                  </button>
                )}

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
                  {user ? (
                    <button
                      type="button"
                      disabled={signingOut}
                      className={ROW_CLASS}
                      onClick={() => {
                        setSigningOut(true);
                        signOut();
                      }}
                    >
                      {signingOut ? t("signingOut") : t("signOut")}
                      <ChevronRightIcon className="size-5 shrink-0 rtl:rotate-180" />
                    </button>
                  ) : null}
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
                          <div className="absolute inset-s-0 bottom-[calc(100%+14px)] z-50 max-h-56 w-full overflow-y-auto rounded-xl border border-border-default bg-white p-2 shadow-2xl dark:bg-background-primary">
                            {groups.map((country) => (
                              <section
                                key={country.code}
                                className="mb-2 last:mb-0"
                              >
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
