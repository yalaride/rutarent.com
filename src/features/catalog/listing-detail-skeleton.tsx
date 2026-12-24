import type { ReactNode } from "react";

import LayoutWrapper from "@/components/layout/LayoutWrapper";
import { Skeleton } from "@/components/ui/skeleton";
import { ListingSkeleton } from "@/features/catalog/listing-skeleton";

const CARD =
  "rounded-[var(--radius-24)] border border-border-default bg-background-primary p-4 sm:p-8";

function CardShell({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`${CARD} ${className}`.trim()}>{children}</div>;
}

function SpecRows({ count }: { count: number }) {
  return (
    <div className="flex flex-col">
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="flex min-h-13 items-center justify-between gap-4 border-b border-border-subtle py-3 last:border-b-0 sm:min-h-14 sm:py-4"
        >
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-28" />
        </div>
      ))}
    </div>
  );
}

export function ListingRecommendedSkeleton() {
  return (
    <LayoutWrapper className="mt-6 md:mt-10">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="mt-8">
        <ListingSkeleton count={4} layout="slider" />
      </div>
    </LayoutWrapper>
  );
}

export function ListingFaqSkeleton() {
  return (
    <LayoutWrapper className="py-10">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-3">
        <Skeleton className="h-8 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="mx-auto mt-8 flex max-w-3xl flex-col gap-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-14 w-full rounded-2xl" />
        ))}
      </div>
    </LayoutWrapper>
  );
}

export function ListingDetailSkeleton() {
  return (
    <article aria-busy="true" className="w-full">
      <span className="sr-only">Loading listing</span>

      <div className="w-full bg-background-primary">
        <LayoutWrapper className="flex min-h-12 items-center py-3 md:min-h-16 md:py-(--spacing-space-20)">
          <div className="flex w-full items-center gap-2 overflow-hidden">
            <Skeleton className="h-4 w-12" />
            <Skeleton className="size-4 rounded-full" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="size-4 rounded-full" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="size-4 rounded-full" />
            <Skeleton className="h-4 w-36" />
          </div>
        </LayoutWrapper>
      </div>

      <LayoutWrapper className="pb-24 sm:pb-(--spacing-space-20)">
        <div className="pt-4 lg:hidden">
          <Skeleton className="h-55 w-full rounded-(--radius-16) sm:h-85 md:h-100" />
          <div className="mt-3 flex items-center gap-2">
            <Skeleton className="h-13.5 w-9 rounded-(--radius-12) sm:h-17 sm:w-10" />
            <div className="flex min-w-0 flex-1 gap-2 overflow-hidden">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton
                  key={index}
                  className="h-13.5 w-[calc((100%-16px)/3)] shrink-0 rounded-(--radius-10) sm:h-17
                   sm:w-[calc((100%-40px)/6)] sm:rounded-(--radius-12)"
                />
              ))}
            </div>
            <Skeleton className="h-13.5 w-9 rounded-(--radius-12) sm:h-17 sm:w-10" />
          </div>
        </div>

        <div className="hidden h-90 grid-cols-[1.15fr_1.15fr_0.6fr_1.15fr] gap-2 lg:grid">
          <Skeleton className="size-full rounded-none" />
          <Skeleton className="size-full rounded-none" />
          <div className="grid grid-rows-2 gap-2">
            <Skeleton className="size-full rounded-none" />
            <Skeleton className="size-full rounded-none" />
          </div>
          <Skeleton className="size-full rounded-none" />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_411px]">
          <div className="contents lg:flex lg:flex-col lg:gap-(--spacing-space-20)">
            <header className="order-1 flex flex-col gap-(--spacing-space-12) sm:gap-(--spacing-space-16)">
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div className="flex w-full flex-col gap-2">
                  <Skeleton className="h-7 w-full max-w-xl sm:h-8 lg:h-10" />
                  <Skeleton className="h-7 w-2/3 max-w-md lg:hidden" />
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Skeleton className="size-10 rounded-full" />
                  <Skeleton className="size-10 rounded-full" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-36" />
              </div>
            </header>

            <CardShell className="order-2 flex flex-col gap-4 sm:gap-5">
              <Skeleton className="h-7 w-24" />
              <div className="grid min-h-21.5 grid-cols-3 gap-1.5 rounded-(--radius-16) bg-background-secondary p-1.5 sm:gap-3">
                <Skeleton className="h-full min-h-18.5 rounded-(--radius-12)" />
                <Skeleton className="h-full min-h-18.5 rounded-(--radius-12) bg-background-primary" />
                <Skeleton className="h-full min-h-18.5 rounded-(--radius-12) bg-background-primary" />
              </div>
              <div className="flex flex-col gap-2">
                {Array.from({ length: 3 }, (_, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between gap-4"
                  >
                    <Skeleton className="h-4 w-40 max-w-[60%]" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                ))}
              </div>
            </CardShell>

            <CardShell className="order-4 flex flex-col gap-4 sm:gap-5">
              <Skeleton className="h-7 w-28" />
              <div className="grid grid-cols-1 gap-x-8 lg:grid-cols-2">
                <SpecRows count={6} />
                <SpecRows count={6} />
              </div>
            </CardShell>

            <CardShell className="order-5 flex flex-col gap-6 sm:gap-8">
              <Skeleton className="h-7 w-28" />
              <div className="border-t border-border-subtle" />
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                {Array.from({ length: 4 }, (_, index) => (
                  <div key={index} className="flex flex-col gap-3">
                    <Skeleton className="h-5 w-40" />
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-28" />
                  </div>
                ))}
              </div>
              <Skeleton className="h-10 w-40 rounded-full" />
            </CardShell>

            <CardShell className="order-6 flex flex-col gap-5 sm:gap-6">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-7 w-48" />
                <Skeleton className="h-4 w-full max-w-lg" />
              </div>
              <div className="flex gap-6 border-b border-border-subtle pb-3">
                <Skeleton className="h-5 w-14" />
                <Skeleton className="h-5 w-24" />
              </div>
              <div className="flex flex-col gap-4">
                <Skeleton className="h-4 w-56" />
                <Skeleton className="h-4 w-64" />
              </div>
              <Skeleton className="h-4 w-full max-w-md" />
            </CardShell>

            <CardShell className="order-7 flex flex-col gap-5 sm:gap-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-7 w-40" />
                  <Skeleton className="h-4 w-64 max-w-full" />
                </div>
                <Skeleton className="h-11 w-full rounded-full sm:w-56" />
              </div>
              <Skeleton className="h-45 w-full rounded-(--radius-16) sm:h-55" />
              <SpecRows count={3} />
            </CardShell>

            <CardShell className="order-8 flex flex-col gap-5 sm:gap-6">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-7 w-44" />
                <Skeleton className="h-4 w-72 max-w-full" />
              </div>
              <div className="grid grid-cols-1 overflow-hidden rounded-(--radius-16) border border-border-default sm:grid-cols-2">
                {Array.from({ length: 4 }, (_, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 border-b border-border-subtle p-4 last:border-b-0 sm:border-b sm:p-5 sm:odd:border-e"
                  >
                    <Skeleton className="size-8 shrink-0 rounded-md" />
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-40 max-w-full" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-2 rounded-(--radius-16) bg-background-secondary p-4 sm:p-5">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-5/6" />
              </div>
            </CardShell>
          </div>

          <aside className="order-3 flex h-fit w-full flex-col rounded-(--radius-24) border border-border-default bg-background-primary p-4 sm:p-(--spacing-space-24) lg:sticky lg:top-6 lg:col-start-2 lg:row-start-1 lg:order-0">
            <div className="flex items-center gap-3">
              <Skeleton className="size-12 shrink-0 rounded-full" />
              <Skeleton className="h-5 w-36" />
            </div>
            <div className="mt-5 border-t border-border-subtle" />
            <div className="mt-6 flex items-center justify-between gap-3">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="size-4 rounded-full" />
            </div>
            <div className="mt-6 border-t border-border-subtle" />
            <div className="mt-4 flex flex-col gap-3">
              <Skeleton className="h-5 w-28" />
              <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
            <div className="mt-5 hidden grid-cols-2 gap-3 sm:grid">
              <Skeleton className="h-11 rounded-full" />
              <Skeleton className="h-11 rounded-full" />
            </div>
          </aside>
        </div>
      </LayoutWrapper>

      <ListingRecommendedSkeleton />
      <ListingFaqSkeleton />

      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-3 border-t border-border-default bg-background-primary px-4 py-3 sm:hidden">
        <Skeleton className="h-11 rounded-full" />
        <Skeleton className="h-11 rounded-full" />
      </div>
    </article>
  );
}
