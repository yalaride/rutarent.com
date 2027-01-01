"use client";

import { ChevronDownIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId } from "react";

import {
  CURRENCY_CODES,
  CURRENCY_SYMBOLS,
  isCurrencyCode,
  type CurrencyCode,
} from "@/domain/currency/currencies";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function formatCurrencyOption(code: CurrencyCode) {
  return `${code} ${CURRENCY_SYMBOLS[code]}`;
}

export function CurrencySwitcher({
  value,
  label,
  onChange,
}: {
  value: CurrencyCode;
  label: string;
  onChange: (currency: CurrencyCode) => void;
}) {
  const t = useTranslations("Currencies");
  const inputId = useId();
  const displayValue = formatCurrencyOption(value);

  return (
    <DropdownMenu>
      <div className="group relative">
        <DropdownMenuTrigger asChild>
          <Input
            id={inputId}
            type="text"
            readOnly
            aria-label={label}
            value={displayValue}
            className="peer cursor-pointer pe-9 text-transparent caret-transparent select-none data-[state=open]:border-primary"
          />
        </DropdownMenuTrigger>

        <Label
          htmlFor={inputId}
          className="pointer-events-none absolute -top-2.5 inset-s-3 bg-background-primary px-1.5 text-xs font-medium text-text-secondary"
        >
          {label}
        </Label>

        <div className="pointer-events-none absolute inset-y-0 inset-s-3 inset-e-9 flex items-center truncate text-sm font-medium text-text-disabled">
          {displayValue}
        </div>

        <ChevronDownIcon className="pointer-events-none absolute inset-e-3 top-1/2 size-4 -translate-y-1/2 text-text-disabled transition-transform duration-200 group-hover:text-primary peer-data-[state=open]:rotate-180 peer-data-[state=open]:text-primary" />
      </div>

      <DropdownMenuContent
        align="start"
        className="z-70 max-h-56 w-(--radix-dropdown-menu-trigger-width) overflow-y-auto rounded-xl border border-border-default bg-background-primary p-1.5 shadow-xl"
      >
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => {
            if (isCurrencyCode(next)) {
              onChange(next);
            }
          }}
        >
          {CURRENCY_CODES.map((code) => {
            const selected = code === value;

            return (
              <DropdownMenuRadioItem
                key={code}
                value={code}
                className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm outline-none transition-colors hover:bg-primary/10 hover:text-primary focus:bg-primary/10 focus:text-primary **:data-[slot=dropdown-menu-radio-item-indicator]:hidden ${
                  selected
                    ? "bg-primary/15 font-semibold text-primary"
                    : "text-text-primary"
                }`}
              >
                <span className="font-medium">{formatCurrencyOption(code)}</span>
                <span
                  className={`text-xs ${selected ? "text-primary" : "text-text-secondary"}`}
                >
                  {t(code)}
                </span>
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
