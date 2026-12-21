"use client";

import { useId, useState } from "react";

import LayoutWrapper from "@/components/layout/LayoutWrapper";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

function FaqCard({
  item,
  idx,
  isOpen,
  baseId,
  onToggle,
}: {
  item: FaqItem;
  idx: number;
  isOpen: boolean;
  baseId: string;
  onToggle: (idx: number) => void;
}) {
  const buttonId = `${baseId}-btn-${idx}`;
  const panelId = `${baseId}-panel-${idx}`;

  return (
    <div className="rounded-(--radius-12) border border-border-default bg-background-primary p-(--spacing-space-24)">
      <button
        id={buttonId}
        type="button"
        aria-controls={panelId}
        aria-expanded={isOpen}
        onClick={() => onToggle(idx)}
        className="flex w-full items-center justify-between gap-4 text-start"
      >
        <span className="min-w-0 flex-1 text-base font-medium leading-6 text-text-primary sm:text-lg sm:leading-7">
          {item.question}
        </span>
        <span
          aria-hidden="true"
          className="relative inline-flex size-5 shrink-0 items-center justify-center text-text-primary"
        >
          <span className="absolute h-0.5 w-3.5 rounded-full bg-current" />
          <span
            className={`absolute h-3.5 w-0.5 rounded-full bg-current transition-transform duration-200 ${
              isOpen ? "scale-y-0" : "scale-y-100"
            }`}
          />
        </span>
      </button>

      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className={`grid transition-[grid-template-rows] duration-200 ease-out ${
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <p className="pt-(--spacing-space-20) text-sm font-normal leading-6 text-text-secondary sm:text-base">
            {item.answer}
          </p>
        </div>
      </div>
    </div>
  );
}

export function LandingFaqAccordion({
  items,
  title,
  subtitle,
  embedded = false,
  align = "center",
  titleClassName,
  sectionClassName,
}: {
  items: FaqItem[];
  title: string;
  subtitle?: string;
  /** Skip outer section padding + LayoutWrapper when nested in another block. */
  embedded?: boolean;
  align?: "center" | "start";
  titleClassName?: string;
  sectionClassName?: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();
  const splitAt = Math.ceil(items.length / 2);
  const leftColumn = items.slice(0, splitAt);
  const rightColumn = items.slice(splitAt);

  const toggle = (idx: number) =>
    setOpenIndex((prev) => (prev === idx ? null : idx));

  const header = (
    <div
      className={`${
        align === "start" ? "mb-6 text-start sm:mb-8" : "mx-auto mb-6 max-w-3xl text-center sm:mb-10"
      } ${embedded ? "lg:mb-10" : align === "start" ? "lg:mb-8" : "lg:mb-12"}`}
    >
      <h2
        id={`${baseId}-title`}
        className={
          titleClassName ??
          "text-3xl font-semibold leading-[1.2] tracking-[-0.02em] text-text-primary sm:text-[40px]"
        }
      >
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-3 text-sm font-normal leading-normal text-text-secondary sm:text-base">
          {subtitle}
        </p>
      ) : null}
    </div>
  );

  const grid = (
    <div className="grid grid-cols-1 items-start gap-(--spacing-space-12) lg:grid-cols-2 lg:gap-x-(--spacing-space-24)">
      {[leftColumn, rightColumn].map((column, columnIndex) => (
        <div
          key={columnIndex}
          className="flex flex-col gap-(--spacing-space-20)"
        >
          {column.map((item, columnItemIndex) => {
            const idx =
              columnIndex === 0 ? columnItemIndex : splitAt + columnItemIndex;

            return (
              <FaqCard
                key={item.id}
                item={item}
                idx={idx}
                isOpen={openIndex === idx}
                baseId={baseId}
                onToggle={toggle}
              />
            );
          })}
        </div>
      ))}
    </div>
  );

  if (embedded) {
    return (
      <div aria-labelledby={`${baseId}-title`}>
        {header}
        {grid}
      </div>
    );
  }

  return (
    <section
      className={
        sectionClassName ??
        "bg-background-primary py-8 sm:py-16 lg:py-(--spacing-space-80)"
      }
      aria-labelledby={`${baseId}-title`}
    >
      <LayoutWrapper>
        {header}
        {grid}
      </LayoutWrapper>
    </section>
  );
}
