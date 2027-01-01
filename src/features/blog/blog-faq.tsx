"use client";

import { useId, useState } from "react";

import type { BlogFaq } from "@/domain/sanity/blog";

function FaqCard({
  item,
  idx,
  isOpen,
  baseId,
  onToggle,
}: {
  item: BlogFaq;
  idx: number;
  isOpen: boolean;
  baseId: string;
  onToggle: (idx: number) => void;
}) {
  const buttonId = `${baseId}-btn-${idx}`;
  const panelId = `${baseId}-panel-${idx}`;

  return (
    <div className="rounded-(--radius-12) border border-border-subtle bg-background-primary px-5 py-4 sm:px-6 sm:py-5">
      <button
        id={buttonId}
        type="button"
        aria-controls={panelId}
        aria-expanded={isOpen}
        onClick={() => onToggle(idx)}
        className="flex w-full items-center justify-between gap-4 text-start"
      >
        <span className="min-w-0 flex-1 text-body font-medium text-text-primary sm:text-[18px] sm:leading-7">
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
          <p className="pt-3 text-body-small leading-normal text-text-secondary sm:text-body">
            {item.answer}
          </p>
        </div>
      </div>
    </div>
  );
}

export function BlogFaqSection({
  items,
  title,
  subtitle,
}: {
  items: BlogFaq[];
  title: string;
  subtitle?: string | null;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();

  if (items.length === 0) return null;

  return (
    <section className="mt-12 sm:mt-16" aria-labelledby={`${baseId}-title`}>
      <h2
        id={`${baseId}-title`}
        className="text-[28px] leading-[1.16] font-semibold tracking-[-0.02em] text-text-primary sm:text-[32px]"
      >
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-3 text-body text-text-secondary">{subtitle}</p>
      ) : null}
      <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:gap-4">
        {items.map((item, idx) => (
          <FaqCard
            key={item.id}
            item={item}
            idx={idx}
            isOpen={openIndex === idx}
            baseId={baseId}
            onToggle={(next) =>
              setOpenIndex((prev) => (prev === next ? null : next))
            }
          />
        ))}
      </div>
    </section>
  );
}
