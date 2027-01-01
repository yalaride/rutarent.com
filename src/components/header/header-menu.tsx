"use client";

import { hasFlag } from "country-flag-icons";
import * as Flags from "country-flag-icons/react/3x2";
import { Settings2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ComponentType } from "react";

import type { CurrencyCode } from "@/domain/currency/currencies";
import type { AppLocale } from "@/domain/geo/locales";
import { Button } from "@/components/ui/button";
import { DisplaySettingsDialog } from "@/features/shell/display-settings-dialog";
import type { MarketGroup } from "@/features/shell/market-group";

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
  };
}) {
  const t = useTranslations("Header");
  const [dialogOpen, setDialogOpen] = useState(false);

  const countryCode = active?.country.toUpperCase();
  const FlagIcon =
    countryCode && hasFlag(countryCode)
      ? (
          Flags as Record<
            string,
            ComponentType<{ className?: string; title?: string }>
          >
        )[countryCode]
      : null;

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="h-6 gap-1.5 border-none bg-transparent px-0 text-body font-medium text-text-inverse hover:bg-white/10 hover:text-text-inverse group-data-[transparent=false]:text-text-primary group-data-[transparent=false]:hover:bg-primary/10 group-data-[transparent=false]:hover:text-primary in-data-[mega-menu-open=true]:text-text-primary in-data-[mega-menu-open=true]:hover:bg-primary/10 in-data-[mega-menu-open=true]:hover:text-primary lg:h-9 lg:gap-2 lg:px-2"
        aria-label={`${currency} - ${active?.placeName ?? t("menu")}`}
        aria-expanded={dialogOpen}
        onClick={() => setDialogOpen(true)}
      >
        <span className="text-body font-medium leading-normal tracking-wide">
          {currency}
        </span>
        <span className="text-body leading-normal opacity-80">•</span>
        {FlagIcon ? (
          <FlagIcon
            className="h-4.5! w-6.75! shrink-0 rounded-xs shadow-xs"
            title={active?.placeName}
          />
        ) : (
          <Settings2Icon className="size-5" />
        )}
      </Button>

      <DisplaySettingsDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        locale={locale}
        currency={currency}
        groups={groups}
        active={
          active
            ? { country: active.country, city: active.city }
            : undefined
        }
      />
    </>
  );
}
