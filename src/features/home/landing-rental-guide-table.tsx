"use client";

import { useState, type ReactNode } from "react";

export type RentalGuideRow = {
  id: string;
  name: ReactNode;
  whyVisit: ReactNode;
  attractions: ReactNode;
};

const PREVIEW_COUNT = 3;

export function LandingRentalGuideTable({
  rows,
  colLocation,
  colWhyVisit,
  colAttractions,
  seeMoreLabel,
  seeLessLabel,
}: {
  rows: readonly RentalGuideRow[];
  colLocation: string;
  colWhyVisit: string;
  colAttractions: string;
  seeMoreLabel: string;
  seeLessLabel: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const canToggle = rows.length > PREVIEW_COUNT;
  const visibleRows =
    expanded || !canToggle ? rows : rows.slice(0, PREVIEW_COUNT);

  return (
    <div className="w-full">
      <div className="hidden overflow-hidden rounded-(--radius-12) border border-border-subtle md:block">
        <table className="w-full table-fixed border-collapse text-start text-base md:text-lg">
          <colgroup>
            <col className="w-[22%]" />
            <col className="w-[36%]" />
            <col className="w-[42%]" />
          </colgroup>
          <thead>
            <tr className="bg-background-secondary text-text-secondary">
              <th className="px-4 py-4 text-start text-base font-medium md:px-6 md:text-lg">
                {colLocation}
              </th>
              <th className="px-4 py-4 text-start text-base font-medium md:px-6 md:text-lg">
                {colWhyVisit}
              </th>
              <th className="px-4 py-4 text-start text-base font-medium md:px-6 md:text-lg">
                {colAttractions}
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr
                key={row.id}
                className="border-t border-border-subtle align-top text-text-secondary"
              >
                <td className="px-4 py-4 text-base font-medium text-text-primary md:px-6 md:text-lg">
                  {row.name}
                </td>
                <td className="px-4 py-4 text-base leading-[1.5] md:px-6 md:text-lg">
                  {row.whyVisit}
                </td>
                <td className="px-4 py-4 text-base leading-[1.5] md:px-6 md:text-lg">
                  {row.attractions}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {visibleRows.map((row) => (
          <article
            key={row.id}
            className="rounded-(--radius-12) border border-border-subtle bg-background-primary p-4"
          >
            <div className="text-lg font-medium leading-7 text-text-primary">
              {row.name}
            </div>
            <div className="mt-3 text-base leading-[1.5] text-text-secondary">
              <span className="mb-1 block font-medium text-text-primary">
                {colWhyVisit}
              </span>
              {row.whyVisit}
            </div>
            <div className="mt-3 text-base leading-[1.5] text-text-secondary">
              <span className="mb-1 block font-medium text-text-primary">
                {colAttractions}
              </span>
              {row.attractions}
            </div>
          </article>
        ))}
      </div>

      {canToggle ? (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
            className="flex h-(--spacing-dim-40) items-center justify-center rounded-(--radius-999) border border-border-default bg-background-primary px-(--spacing-space-24) font-sans text-base font-medium text-text-primary transition hover:bg-background-secondary active:scale-95"
          >
            {expanded ? seeLessLabel : seeMoreLabel}
          </button>
        </div>
      ) : null}
    </div>
  );
}
