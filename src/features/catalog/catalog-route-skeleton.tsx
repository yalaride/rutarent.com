import LayoutWrapper from "@/components/layout/LayoutWrapper";
import { Skeleton } from "@/components/ui/skeleton";
import { ListingSkeleton } from "@/features/catalog/listing-skeleton";

export function MarketHomeSkeleton() {
  return (
    <div aria-busy="true" className="w-full">
      <span className="sr-only">Loading page</span>
      <section className="bg-background-primary pt-24 pb-6 md:h-124.75 md:bg-background-section md:pt-0 lg:h-155">
        <LayoutWrapper
          variant="landing"
          className="flex h-full flex-col justify-center gap-6 py-8"
        >
          <Skeleton className="h-10 w-72 max-w-full md:h-12 md:w-96" />
          <Skeleton className="h-45 w-full rounded-(--radius-24) md:h-55" />
          <div className="flex gap-3 overflow-hidden">
            {Array.from({ length: 8 }, (_, index) => (
              <Skeleton key={index} className="size-14 shrink-0 rounded-full" />
            ))}
          </div>
        </LayoutWrapper>
      </section>

      <section className="py-6 md:py-10">
        <LayoutWrapper variant="landing">
          <Skeleton className="h-7 w-48" />
          <div className="mt-6 flex gap-4 overflow-hidden">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton
                key={index}
                className="h-28 w-28 shrink-0 rounded-(--radius-16)"
              />
            ))}
          </div>
        </LayoutWrapper>
      </section>

      <LayoutWrapper variant="landing" className="mt-6 md:mt-10">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-64 max-w-full" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <div className="mt-8">
          <ListingSkeleton count={4} layout="slider" />
        </div>
      </LayoutWrapper>
    </div>
  );
}

export function SearchScreenSkeleton() {
  return (
    <div aria-busy="true" className="min-h-screen bg-background-primary">
      <span className="sr-only">Loading results</span>
      <div className="w-full bg-background-section py-4">
        <LayoutWrapper className="flex flex-col gap-3">
          <Skeleton className="h-12 w-full rounded-full bg-white/15" />
          <div className="flex gap-2 overflow-hidden">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton
                key={index}
                className="h-9 w-24 shrink-0 rounded-full bg-white/15"
              />
            ))}
          </div>
        </LayoutWrapper>
      </div>

      <section className="w-full bg-border-subtle">
        <LayoutWrapper className="py-(--spacing-space-40)">
          <ListingSkeleton count={4} layout="slider" />
        </LayoutWrapper>
      </section>

      <LayoutWrapper className="py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[302px_minmax(0,1fr)]">
          <div className="hidden flex-col gap-4 lg:flex">
            <Skeleton className="h-8 w-32" />
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-xl" />
            ))}
          </div>
          <div className="flex flex-col gap-4">
            <ListingSkeleton count={4} />
          </div>
        </div>
      </LayoutWrapper>
    </div>
  );
}
