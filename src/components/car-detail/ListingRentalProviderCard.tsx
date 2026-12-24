import Image from "next/image";
import { ArrowRight, MapPin } from "lucide-react";

import { Link } from "@/i18n/navigation";

export type ListingRentalProviderCardProps = {
  title: string;
  subtitle: string;
  viewAllCarsLabel: string;
  viewMoreDetailLabel: string;
  locationLabel: string;
  listedInLabel: string;
  fleetCategoriesLabel: string;
  locationValue: string;
  listedInValue: string;
  fleetCategories: string[];
  dealerHref: string;
  mapsSearchUrl: string;
  mapPreviewImage?: string;
};

export function ListingRentalProviderCard({
  title,
  subtitle,
  viewAllCarsLabel,
  viewMoreDetailLabel,
  locationLabel,
  listedInLabel,
  fleetCategoriesLabel,
  locationValue,
  listedInValue,
  fleetCategories,
  dealerHref,
  mapsSearchUrl,
  mapPreviewImage,
}: ListingRentalProviderCardProps) {
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    locationValue,
  )}&z=13&output=embed`;

  return (
    <section className="flex flex-col gap-5 rounded-(--radius-24) border border-border-default bg-background-primary p-4 sm:gap-6 sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <h2 className="text-[20px] font-semibold leading-[1.26] tracking-[-0.02em] text-text-primary sm:text-[24px]">
            {title}
          </h2>
          <p className="text-[14px] font-normal leading-normal text-text-secondary sm:text-[15px]">
            {subtitle}
          </p>
        </div>

        <Link
          href={dealerHref}
          className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full border border-primary bg-transparent px-5 py-2.5 text-[14px] font-medium text-primary no-underline transition-colors hover:bg-primary/5 sm:w-auto"
        >
          <span>{viewAllCarsLabel}</span>
          <ArrowRight className="size-4 shrink-0 rtl:rotate-180" />
        </Link>
      </div>

      <div className="relative h-45 w-full overflow-hidden rounded-(--radius-16) border border-border-subtle bg-background-secondary sm:h-55">
        {mapPreviewImage ? (
          <Image
            src={mapPreviewImage}
            alt={locationValue}
            fill
            sizes="(min-width: 1024px) 720px, 100vw"
            className="object-cover"
          />
        ) : (
          <iframe
            title={locationValue}
            src={mapEmbedUrl}
            className="absolute inset-0 size-full border-0 grayscale"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}

        <a
          href={mapsSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute inset-s-1/2 top-1/2 z-10 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-background-primary px-4 py-2 text-[14px] font-medium text-text-primary no-underline shadow-medium transition-transform hover:scale-[1.02] rtl:translate-x-1/2"
        >
          <MapPin className="size-4 shrink-0 text-text-primary" />
          <span>{viewMoreDetailLabel}</span>
        </a>
      </div>

      <dl className="flex flex-col">
        <div className="flex min-h-13 flex-col gap-1 border-b border-border-subtle py-3 sm:min-h-14 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:py-4">
          <dt className="text-[14px] font-normal leading-normal text-text-secondary sm:text-[15px]">
            {locationLabel}
          </dt>
          <dd className="text-[14px] font-medium leading-normal text-text-primary sm:text-end sm:text-[15px]">
            {locationValue}
          </dd>
        </div>

        {listedInValue ? (
          <div className="flex min-h-13 flex-col gap-1 border-b border-border-subtle py-3 sm:min-h-14 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:py-4">
            <dt className="text-[14px] font-normal leading-normal text-text-secondary sm:text-[15px]">
              {listedInLabel}
            </dt>
            <dd className="text-[14px] font-medium leading-normal text-text-primary sm:text-end sm:text-[15px]">
              {listedInValue}
            </dd>
          </div>
        ) : null}

        {fleetCategories.length > 0 ? (
          <div className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:py-4">
            <dt className="shrink-0 text-[14px] font-normal leading-normal text-text-secondary sm:text-[15px]">
              {fleetCategoriesLabel}
            </dt>
            <dd className="flex flex-wrap gap-2 sm:justify-end">
              {fleetCategories.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center rounded-full border border-border-default bg-background-primary px-3.5 py-1.5 text-[13px] font-medium text-text-primary"
                >
                  {item}
                </span>
              ))}
            </dd>
          </div>
        ) : null}
      </dl>
    </section>
  );
}
