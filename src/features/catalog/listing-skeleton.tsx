import { Skeleton } from "@/components/ui/skeleton";

function ListingCardSkeleton() {
  return (
    <div className="flex w-full flex-col overflow-hidden rounded-[16px] border border-border-default bg-background-primary pb-5">
      <Skeleton className="h-50 w-full rounded-none" />
      <div className="flex flex-col gap-3 px-4 pt-3">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-3 w-20" />
          </div>
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
        </div>
        <div className="flex items-center justify-between gap-3 pt-1">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex flex-1 gap-2">
            <Skeleton className="h-10 flex-1 rounded-full" />
            <Skeleton className="h-10 flex-1 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ListingSkeleton({
  count = 6,
  layout = "grid",
}: {
  count?: number;
  layout?: "grid" | "slider";
}) {
  const cards = Array.from({ length: count }, (_, index) => (
    <ListingCardSkeleton key={index} />
  ));

  if (layout === "slider") {
    return (
      <div className="flex gap-4 overflow-hidden">
        {cards.map((card, index) => (
          <div
            key={index}
            className="w-full min-w-0 shrink-0 sm:w-[calc((100%-16px)/2)] lg:w-[calc((100%-32px)/3)] xl:w-[calc((100%-48px)/4)]"
          >
            {card}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{cards}</div>
  );
}
