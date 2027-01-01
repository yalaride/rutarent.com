"use client";

import * as React from "react";
import { Check } from "lucide-react";

export type DocumentItem = {
  label: string;
  note?: string;
};

export type ListingDocumentsCardProps = {
  title: string;
  subtitle: string;
  localTabLabel: string;
  internationalTabLabel: string;
  localItems: DocumentItem[];
  localFooter: string;
  internationalItems: DocumentItem[];
  internationalFooter: string;
};

export function ListingDocumentsCard({
  title,
  subtitle,
  localTabLabel,
  internationalTabLabel,
  localItems,
  localFooter,
  internationalItems,
  internationalFooter,
}: ListingDocumentsCardProps) {
  const [activeTab, setActiveTab] = React.useState<"local" | "international">(
    "local",
  );

  const items = activeTab === "local" ? localItems : internationalItems;
  const footer = activeTab === "local" ? localFooter : internationalFooter;

  return (
    <section className="flex flex-col gap-5 rounded-[var(--radius-24)] border border-border-default bg-background-primary p-4 sm:gap-6 sm:p-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-[20px] font-semibold leading-[1.26] tracking-[-0.02em] text-text-primary sm:text-[24px]">
          {title}
        </h2>
        <p className="text-[14px] font-normal leading-[1.5] text-text-secondary sm:text-[15px]">
          {subtitle}
        </p>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label={title}
        className="flex items-center gap-6 border-b border-border-subtle"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "local"}
          onClick={() => setActiveTab("local")}
          className={`-mb-px cursor-pointer border-b-2 pb-3 text-[15px] font-medium transition-colors ${
            activeTab === "local"
              ? "border-primary text-primary"
              : "border-transparent text-text-secondary hover:text-text-primary"
          }`}
        >
          {localTabLabel}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "international"}
          onClick={() => setActiveTab("international")}
          className={`-mb-px cursor-pointer border-b-2 pb-3 text-[15px] font-medium transition-colors ${
            activeTab === "international"
              ? "border-primary text-primary"
              : "border-transparent text-text-secondary hover:text-text-primary"
          }`}
        >
          {internationalTabLabel}
        </button>
      </div>

      {/* Checklist */}
      <ul className="flex flex-col gap-4 py-1">
        {items.map((item, idx) => (
          <li key={`${activeTab}-${idx}`} className="flex items-start gap-3">
            <Check
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-primary"
            />
            <div className="flex flex-col gap-0.5">
              <span className="text-[15px] font-normal leading-[1.5] text-text-primary">
                {item.label}
              </span>
              {item.note ? (
                <span className="text-[13px] font-normal leading-[1.45] text-text-secondary">
                  {item.note}
                </span>
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      <p className="pt-2 text-[13px] font-normal leading-[1.5] text-text-secondary sm:text-[14px]">
        {footer}
      </p>
    </section>
  );
}
