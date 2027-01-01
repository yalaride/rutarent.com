"use client";

import { InfoTooltip } from "@/components/car-detail/InfoTooltip";

export type RentalTermItem = {
  key: string;
  label: string;
  tooltip: string;
};

function getTermTooltipAlign(idx: number) {
  const twoColAlign = idx % 2 === 0 ? "start" : "end";

  return {
    base: twoColAlign,
    sm: twoColAlign,
    lg: twoColAlign,
  } as const;
}

export function ListingRentalTerms({
  title,
  items,
  className,
}: {
  title: string;
  items: RentalTermItem[];
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col gap-[var(--spacing-space-12)]${
        className ? ` ${className}` : ""
      }`}
    >
      <h3 className="text-[15px] font-semibold leading-[1.4] text-text-primary sm:text-[16px]">
        {title}
      </h3>

      <div className="grid w-max max-w-full grid-cols-[minmax(0,auto)_minmax(0,auto)] gap-x-(--spacing-space-40) gap-y-(--spacing-space-12) text-[13px] leading-[1.4] text-text-secondary sm:text-[14px] lg:text-[15px]">
        {items.map((item, idx) => (
          <div
            key={item.key}
            className="inline-flex min-w-0 items-center gap-1.5 text-start"
          >
            <span className="truncate">{item.label}</span>
            <InfoTooltip
              content={item.tooltip}
              label={item.label}
              align={getTermTooltipAlign(idx)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
