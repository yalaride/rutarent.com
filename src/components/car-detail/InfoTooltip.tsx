"use client";

import * as React from "react";
import { Info } from "lucide-react";

type TooltipAlign = "start" | "center" | "end";

type ResponsiveAlign =
  | TooltipAlign
  | {
      base?: TooltipAlign;
      sm?: TooltipAlign;
      lg?: TooltipAlign;
    };

const ALIGN_BASE: Record<TooltipAlign, string> = {
  start: "left-auto start-0 end-auto translate-x-0",
  end: "left-auto start-auto end-0 translate-x-0",
  center: "start-auto end-auto left-1/2 -translate-x-1/2",
};

const ALIGN_SM: Record<TooltipAlign, string> = {
  start: "sm:left-auto sm:start-0 sm:end-auto sm:translate-x-0",
  end: "sm:left-auto sm:start-auto sm:end-0 sm:translate-x-0",
  center: "sm:start-auto sm:end-auto sm:left-1/2 sm:-translate-x-1/2",
};

const ALIGN_LG: Record<TooltipAlign, string> = {
  start: "lg:left-auto lg:start-0 lg:end-auto lg:translate-x-0",
  end: "lg:left-auto lg:start-auto lg:end-0 lg:translate-x-0",
  center: "lg:start-auto lg:end-auto lg:left-1/2 lg:-translate-x-1/2",
};

function getAlignClasses(align: ResponsiveAlign) {
  if (typeof align === "string") {
    return ALIGN_BASE[align];
  }

  return [
    ALIGN_BASE[align.base ?? "center"],
    align.sm ? ALIGN_SM[align.sm] : "",
    align.lg ? ALIGN_LG[align.lg] : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function InfoTooltip({
  content,
  label,
  align = "center",
}: {
  content: string;
  label: string;
  align?: ResponsiveAlign;
}) {
  const [open, setOpen] = React.useState(false);

  return (
    <span
      className="relative inline-flex shrink-0 items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="inline-flex cursor-pointer items-center justify-center rounded-full p-0.5 text-text-secondary transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <Info className="size-3.5 shrink-0 sm:size-4" aria-hidden="true" />
      </button>

      {open ? (
        <span
          role="tooltip"
          className={`pointer-events-none absolute bottom-full z-30 mb-2 w-max min-w-[9.5rem] max-w-[min(11.5rem,calc(100vw-2rem))] whitespace-normal break-words rounded-[var(--radius-8)] border border-border-default bg-text-primary px-2.5 py-1.5 text-start text-[0.8125rem] font-light leading-[1.45] tracking-[0.01em] text-text-inverse shadow-[var(--shadow-medium)] sm:max-w-[15rem] sm:rounded-[var(--radius-12)] sm:px-3 sm:py-2 lg:max-w-[17rem] ${getAlignClasses(align)}`}
        >
          {content}
        </span>
      ) : null}
    </span>
  );
}
