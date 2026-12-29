"use client";

import * as React from "react";
import Image from "next/image";
import { MapPin, Star, Crown } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";

import { Button } from "@/components/ui/button";
import { showListingNavLoader } from "@/features/catalog/listing-nav-loader";
import { Link, useRouter } from "@/i18n/navigation";
import {
  HeartIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CheckIcon,
  RoadIcon,
} from "@/components/icons";
import {
  ListingContactModal,
  type ContactModalMode,
} from "@/components/contact-button/ListingContactActions";
import {
  isWishlisted,
  subscribeWishlist,
  toggleWishlistId,
} from "@/features/wishlist/wishlist-store";
import { trackListingEvent } from "@/features/catalog/track-listing-event";

export type ListingBadgeType = "premium" | "featured" | "none";

export type ListingCardModel = {
  id: string;
  href: string;
  title: string;
  specsLine?: string;
  locationLabel?: string;
  images: string[];

  // Badge: "premium" | "featured" | "none"
  badge?: ListingBadgeType;
  isPremium?: boolean;
  premiumLabel?: string;
  featuredLabel?: string;

  // Daily pricing
  dailyDiscount?: string | null;
  dailyOriginalPrice?: string | null;
  dailyPrice: string;
  dailyKm: string;
  perDayLabel: string;

  // Monthly pricing
  monthlyDiscount?: string | null;
  monthlyOriginalPrice?: string | null;
  monthlyPrice: string | null;
  monthlyKm: string;
  perMonthLabel: string;

  // Checklist
  features: string[];

  // Actions
  phoneHref?: string | null;
  whatsappHref?: string | null;
  dealerName: string;
  dealerLogoUrl?: string | null;
  dealerHref?: string | null;
  callLabel: string;
  whatsappLabel: string;
  likeLabel: string;
  likedLabel: string;
  prevImageLabel?: string;
  nextImageLabel?: string;
  bookNowLabel?: string;
  viewOfferLabel?: string;
};

function formatUnit(label: string, fallback: "day" | "mon"): string {
  const trimmed = label.trim();
  const clean = trimmed.replace(/^\/?\s*(per\s*)?/i, "").trim();
  const lower = clean.toLowerCase();
  if (lower.startsWith("mon")) return "/ mon";
  if (lower.startsWith("day")) return "/ day";
  if (trimmed.startsWith("/")) return trimmed;
  return `/ ${clean || fallback}`;
}

export function ListingCard({
  listing,
  variant = "vertical",
  hideFooter = false,
}: {
  listing: ListingCardModel;
  /**
   * "vertical": always vertical card (sliders)
   * "responsive": vertical on mobile (1 col) & tablet (2 cols), exact horizontal card on laptop/desktop (lg+)
   */
  variant?: "vertical" | "responsive";
  hideFooter?: boolean;
}) {
  const t = useTranslations("Listings");
  const router = useRouter();
  const [currentImageIndex, setCurrentImageIndex] = React.useState(0);
  const [isLiked, setIsLiked] = React.useState(false);

  React.useEffect(() => {
    const sync = () => setIsLiked(isWishlisted(listing.id));
    sync();
    return subscribeWishlist(sync);
  }, [listing.id]);
  React.useEffect(() => {
    const card = document.querySelector<HTMLElement>(
      `[data-listing-id="${CSS.escape(listing.id)}"]`,
    );
    if (!card || !("IntersectionObserver" in window)) return;
    let tracked = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!tracked && entries.some((entry) => entry.isIntersecting)) {
          tracked = true;
          trackListingEvent("listing_impression", listing.id, { surface: "catalog" });
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(card);
    return () => observer.disconnect();
  }, [listing.id]);
  const [contactModal, setContactModal] =
    React.useState<ContactModalMode>(null);

  const images =
    listing.images?.length > 0 ? listing.images : ["/landing-page/hero.png"];

  const badgeType: ListingBadgeType =
    listing.badge ?? (listing.isPremium ? "premium" : "none");

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsLiked(toggleWishlistId(listing.id));
  };

  const handleOpenListing = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    trackListingEvent("listing_click", listing.id, { surface: "catalog" });
    // Paint the global skeleton immediately — before the listing route mounts.
    showListingNavLoader();
    const href = listing.href;
    requestAnimationFrame(() => {
      router.push(href);
    });
  };

  const dailyUnit = formatUnit(listing.perDayLabel, "day");
  const monthlyUnit = formatUnit(listing.perMonthLabel, "mon");
  const viewOfferLabel = listing.viewOfferLabel || "View Offer";
  const visibleHorizontalDots = Math.min(images.length, 4);
  const phoneIconAlt = t("phoneIconAlt");
  const whatsappIconAlt = t("whatsappIconAlt");

  const featuresList = React.useMemo(
    () =>
      (listing.features ?? [])
        .filter((f) => f && f !== listing.dealerName)
        .slice(0, 4),
    [listing.dealerName, listing.features],
  );

  // Vertical card JSX (Mobile, Tablet 2-col, and Sliders)
  const verticalCard = (
    <div
      data-slot="listing-card"
      data-listing-id={listing.id}
      className={`group relative flex w-full flex-col gap-2.5 overflow-hidden rounded-[16px] border border-border-default bg-background-primary p-0 pb-5 shadow-small transition-shadow duration-200 hover:shadow-medium ${
        hideFooter ? "" : "min-h-113.5"
      } ${variant === "responsive" ? "lg:hidden" : ""}`}
    >
      {/* 1. IMAGE CONTAINER */}
      <div className="group/image relative h-50 w-full shrink-0 overflow-hidden bg-background-secondary">
        <Link
          href={listing.href}
          onClick={handleOpenListing}
          className="relative block size-full"
        >
          <Image
            src={images[currentImageIndex]}
            alt={listing.title}
            fill
            sizes="(max-width: 640px) 85vw, 308px"
            priority={false}
            className="object-cover transition-transform duration-300 group-hover/image:scale-105"
          />

          {/* Centered View Offer pill on image hover */}
          <span className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/25 opacity-0 transition-opacity duration-200 group-hover/image:opacity-100">
            <span className="inline-flex max-w-[calc(100%-96px)] items-center justify-center truncate rounded-full bg-primary px-4 py-2 text-xs font-semibold text-text-inverse shadow-medium transition-transform duration-200 group-hover/image:scale-105">
              {viewOfferLabel}
            </span>
          </span>
        </Link>

        {/* Badge: Premium OR Featured OR None */}
        {badgeType === "premium" && listing.premiumLabel ? (
          <Badge
            variant="premium"
            className="absolute inset-s-2.5 top-2.5 z-20 max-w-[calc(100%-64px)]"
          >
            <Crown className="shrink-0" />
            <span className="truncate">{listing.premiumLabel}</span>
          </Badge>
        ) : badgeType === "featured" && listing.featuredLabel ? (
          <Badge
            variant="featured"
            className="absolute inset-s-2.5 top-2.5 z-20 max-w-[calc(100%-64px)]"
          >
            <Star className="size-3.5 shrink-0" />
            <span className="truncate">{listing.featuredLabel}</span>
          </Badge>
        ) : null}

        {/* Favorite Heart Button */}
        <button
          type="button"
          onClick={handleLike}
          aria-label={isLiked ? listing.likedLabel : listing.likeLabel}
          className="absolute inset-e-2.5 top-2.5 z-20 flex size-8 items-center justify-center rounded-full border border-border-subtle bg-background-primary/80 backdrop-blur-xs"
        >
          <HeartIcon
            className={`size-4 transition-colors ${
              isLiked ? "fill-danger text-danger" : "text-text-primary"
            }`}
          />
        </button>

        {/* Carousel Controls */}
        {images.length > 1 ? (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label={listing.prevImageLabel ?? "Previous"}
              className="absolute inset-s-2 top-1/2 z-20 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-background-primary/80 text-text-primary opacity-0 shadow-xs backdrop-blur-xs transition group-hover/image:opacity-100 hover:bg-background-primary rtl:rotate-180"
            >
              <ChevronLeftIcon className="size-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={listing.nextImageLabel ?? "Next"}
              className="absolute inset-e-2 top-1/2 z-20 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-background-primary/80 text-text-primary opacity-0 shadow-xs backdrop-blur-xs transition group-hover/image:opacity-100 hover:bg-background-primary rtl:rotate-180"
            >
              <ChevronRightIcon className="size-4" />
            </button>

            <div className="absolute bottom-2 left-1/2 z-20 flex h-3 -translate-x-1/2 items-center justify-center gap-0.75 rounded-full bg-black/45 px-2 py-1 backdrop-blur-xs">
              {images.slice(0, 5).map((_, idx) => (
                <span
                  key={idx}
                  className={`size-1.5 rounded-full transition-all ${
                    idx === currentImageIndex ? "w-2.5 bg-white" : "bg-white/50"
                  }`}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>

      {/* 2. CONTENT CONTAINER */}
      <div className="flex flex-1 flex-col justify-between gap-2.5 px-4 py-0">
        <Link
          href={listing.href}
          onClick={handleOpenListing}
          className="group/title block w-full"
        >
          <h3 className="truncate font-sans text-[18px] font-medium leading-[140%] tracking-normal text-text-primary transition-colors group-hover/title:text-primary">
            {listing.title}
          </h3>
        </Link>

        {/* Price Section */}
        <div className="flex w-full items-stretch justify-between gap-2.5">
          {/* Daily Price Column */}
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {listing.dailyDiscount ? (
                <span className="inline-flex h-5 min-w-9 shrink-0 items-center justify-center rounded-(--radius-4) bg-text-primary px-(--spacing-space-10) font-sans text-xs font-normal leading-[1.1] text-text-inverse">
                  {listing.dailyDiscount}
                </span>
              ) : null}
              {listing.dailyOriginalPrice ? (
                <span className="whitespace-nowrap text-[11px] font-normal text-text-disabled line-through sm:text-[12px]">
                  {listing.dailyOriginalPrice}
                </span>
              ) : null}
            </div>

            <div className="flex flex-wrap items-baseline gap-x-1">
              <span className="whitespace-nowrap text-[15px] font-semibold leading-tight tracking-[-0.02em] text-text-primary sm:text-[17px]">
                {listing.dailyPrice}
              </span>
              <span className="whitespace-nowrap text-[11px] leading-none text-text-secondary">
                {dailyUnit}
              </span>
            </div>

            <div className="flex items-center gap-1 text-[12px] text-text-secondary">
              <RoadIcon className="size-3.5 shrink-0" />
              <span className="whitespace-nowrap">{listing.dailyKm}</span>
            </div>
          </div>

          {listing.monthlyPrice ? (
            <>
              <div className="w-0 shrink-0 border-e-[0.5px] border-border-default" />

              {/* Monthly Price Column */}
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  {listing.monthlyDiscount ? (
                    <span className="inline-flex h-5 min-w-9 shrink-0 items-center justify-center rounded-(--radius-4) bg-text-primary px-(--spacing-space-10) font-sans text-xs font-normal leading-[1.1] text-text-inverse">
                      {listing.monthlyDiscount}
                    </span>
                  ) : null}
                  {listing.monthlyOriginalPrice ? (
                    <span className="whitespace-nowrap text-[11px] font-normal text-text-disabled line-through sm:text-[12px]">
                      {listing.monthlyOriginalPrice}
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-baseline gap-x-1">
                  <span className="whitespace-nowrap text-[15px] font-semibold leading-tight tracking-[-0.02em] text-text-primary sm:text-[17px]">
                    {listing.monthlyPrice}
                  </span>
                  <span className="whitespace-nowrap text-[11px] leading-none text-text-secondary">
                    {monthlyUnit}
                  </span>
                </div>

                <div className="flex items-center gap-1 text-[12px] text-text-secondary">
                  <RoadIcon className="size-3.5 shrink-0" />
                  <span className="whitespace-nowrap">{listing.monthlyKm}</span>
                </div>
              </div>
            </>
          ) : null}
        </div>

        {!hideFooter ? (
          <>
            <div className="h-0 w-full shrink-0 border-t-[0.5px] border-border-subtle" />

            {/* Features Checklist */}
            <div className="grid w-full grid-cols-2 grid-rows-2 gap-x-2 gap-y-1">
              {featuresList.map((feature, idx) => (
                <div
                  key={idx}
                  className="flex min-w-0 items-center gap-1.5 text-[13px] font-normal leading-tight text-text-secondary"
                >
                  <CheckIcon className="size-3.5 shrink-0 text-text-secondary" />
                  <span className="truncate">{feature}</span>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex h-10 w-full items-center gap-2">
              <Button
                type="button"
                variant="outline-brand"
                size="sm"
                className="flex-1 px-0"
                aria-label={listing.callLabel}
                onClick={() => setContactModal("call")}
              >
                <Image
                  unoptimized
                  src="/icons/phone.svg"
                  alt={phoneIconAlt}
                  width={20}
                  height={20}
                  aria-hidden="true"
                  className="size-5 shrink-0"
                />
              </Button>

              <Button
                type="button"
                variant="whatsapp-outline"
                size="sm"
                className="flex-1 px-0"
                aria-label={listing.whatsappLabel}
                onClick={() => setContactModal("whatsapp")}
              >
                <Image
                  unoptimized
                  src="/icons/whatsapp.svg"
                  alt={whatsappIconAlt}
                  width={20}
                  height={20}
                  aria-hidden="true"
                  className="size-5 shrink-0"
                />
              </Button>

              {listing.dealerHref ? (
                <Link
                  href={listing.dealerHref}
                  aria-label={listing.dealerName}
                  title={listing.dealerName}
                  className="group/dealer flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-(--radius-999) border border-border-default bg-background-primary p-1 text-text-secondary no-underline transition-colors hover:border-primary hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  {listing.dealerLogoUrl ? (
                    <Image
                      src={listing.dealerLogoUrl}
                      alt={listing.dealerName}
                      width={36}
                      height={36}
                      className="size-full object-contain"
                    />
                  ) : (
                    <span className="text-xs font-semibold text-text-primary transition-colors group-hover/dealer:text-primary">
                      {listing.dealerName.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </Link>
              ) : (
                <div
                  title={listing.dealerName}
                  className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-(--radius-999) border border-border-default bg-background-primary p-1 transition-colors hover:border-primary hover:bg-primary/10"
                >
                  {listing.dealerLogoUrl ? (
                    <Image
                      src={listing.dealerLogoUrl}
                      alt={listing.dealerName}
                      width={36}
                      height={36}
                      className="size-full object-contain"
                    />
                  ) : (
                    <span className="text-xs font-semibold text-text-primary transition-colors hover:text-primary">
                      {listing.dealerName.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );

  const contactModalNode = hideFooter ? null : (
    <ListingContactModal
      mode={contactModal}
      onClose={() => setContactModal(null)}
      supplierName={listing.dealerName}
      supplierLogo={listing.dealerLogoUrl}
      phoneHref={listing.phoneHref || listing.href}
      whatsappHref={listing.whatsappHref || listing.href}
      hasWhatsappNumber={Boolean(listing.whatsappHref)}
      listingId={listing.id}
    />
  );

  if (variant === "vertical") {
    return (
      <>
        {verticalCard}
        {contactModalNode}
      </>
    );
  }

  // Horizontal Card JSX for Laptop & Desktop (lg+)
  return (
    <>
      {verticalCard}

      <article className="@container group hidden min-h-60.5 flex-row items-stretch gap-4 rounded-(--radius-24) border border-border-default bg-background-primary p-(--spacing-space-16) shadow-small transition-shadow duration-200 hover:shadow-medium lg:flex xl:gap-(--spacing-space-20)">
        {/* Left Image Carousel */}
        <div className="group/image relative min-h-52 w-57 shrink-0 overflow-hidden rounded-(--radius-16) bg-background-secondary xl:w-67 2xl:w-81">
          <Link
            href={listing.href}
            onClick={handleOpenListing}
            className="relative block size-full"
          >
            <Image
              src={images[currentImageIndex]}
              alt={listing.title}
              fill
              sizes="(max-width: 1279px) 228px, (max-width: 1535px) 268px, 324px"
              className="object-cover transition-transform duration-300 group-hover/image:scale-105"
            />

            {/* Centered View Offer pill on image hover */}
            <span className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/25 opacity-0 transition-opacity duration-200 group-hover/image:opacity-100">
              <span className="inline-flex max-w-[calc(100%-96px)] items-center justify-center truncate rounded-full bg-primary px-4 py-2 text-xs font-semibold text-text-inverse shadow-medium transition-transform duration-200 group-hover/image:scale-105">
                {viewOfferLabel}
              </span>
            </span>
          </Link>

          {/* Wishlist Heart */}
          <button
            type="button"
            onClick={handleLike}
            aria-label={isLiked ? listing.likedLabel : listing.likeLabel}
            aria-pressed={isLiked}
            className="absolute inset-e-3 top-3 z-20 flex size-8 cursor-pointer items-center justify-center gap-(--spacing-space-6) rounded-(--radius-999) bg-background-primary shadow-small"
          >
            <HeartIcon
              className={`size-4 stroke-[1.5] transition-colors ${
                isLiked ? "fill-danger text-danger" : "text-text-primary"
              }`}
            />
          </button>

          {/* Image Prev/Next + Pill Scroller */}
          {images.length > 1 ? (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label={listing.prevImageLabel ?? "Previous image"}
                className="absolute inset-s-2.5 top-1/2 z-20 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-(--radius-999) bg-black/55 text-text-inverse transition-colors hover:bg-black/75 rtl:rotate-180"
              >
                <ChevronLeftIcon className="size-3.5 stroke-[1.5]" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label={listing.nextImageLabel ?? "Next image"}
                className="absolute inset-e-2.5 top-1/2 z-20 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-(--radius-999) bg-black/55 text-text-inverse transition-colors hover:bg-black/75 rtl:rotate-180"
              >
                <ChevronRightIcon className="size-3.5 stroke-[1.5]" />
              </button>

              <div className="absolute bottom-2.5 left-1/2 z-20 flex h-3 -translate-x-1/2 items-center gap-0.75 rounded-(--radius-999) bg-black/50 px-1.25 py-0.75 backdrop-blur-xs">
                {Array.from({ length: visibleHorizontalDots }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setCurrentImageIndex(idx);
                    }}
                    aria-label={`Image ${idx + 1}`}
                    className={`h-1.5 cursor-pointer rounded-(--radius-999) transition-all ${
                      currentImageIndex % visibleHorizontalDots === idx
                        ? "w-5 bg-background-primary"
                        : "w-1.5 bg-background-primary/60"
                    }`}
                  />
                ))}
              </div>
            </>
          ) : null}
        </div>

        {/* Right Detailed Section */}
        <div className="flex min-h-52 min-w-0 flex-1 flex-col justify-between gap-4 2xl:gap-(--spacing-space-20)">
          {/* Row 1: Name + Specs + Badge (Premium / Featured / None) */}
          <div className="flex min-h-12 items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <Link
                href={listing.href}
                onClick={handleOpenListing}
                className="block truncate text-xl font-semibold leading-[1.26] tracking-[-0.02em] text-text-primary transition-colors hover:text-primary 2xl:text-2xl"
              >
                {listing.title}
              </Link>
              {listing.specsLine ? (
                <p className="mt-1 truncate text-[13px] font-medium leading-[1.2] text-text-secondary">
                  {listing.specsLine}
                </p>
              ) : null}
            </div>

            {badgeType === "premium" && listing.premiumLabel ? (
              <Badge variant="premium">
                <Crown className="shrink-0" />
                <span>{listing.premiumLabel}</span>
              </Badge>
            ) : badgeType === "featured" && listing.featuredLabel ? (
              <Badge variant="featured">
                <Star className="shrink-0" />
                <span className="truncate">{listing.featuredLabel}</span>
              </Badge>
            ) : null}
          </div>

          {/* Row 2: Price Section + Checklist */}
          <div
            className={`grid w-full grid-cols-1 items-stretch gap-3 @min-[680px]:items-center @min-[680px]:gap-x-4 @min-[680px]:gap-y-0 ${
              featuresList.length > 0 && listing.monthlyPrice
                ? "@min-[680px]:grid-cols-[minmax(min-content,1fr)_auto_minmax(min-content,1fr)_minmax(148px,1fr)] @min-[820px]:grid-cols-[minmax(min-content,1fr)_auto_minmax(min-content,1fr)_minmax(156px,1fr)] @min-[1000px]:grid-cols-[minmax(min-content,1fr)_auto_minmax(min-content,1fr)_minmax(178px,1fr)]"
                : featuresList.length > 0
                  ? "@min-[680px]:grid-cols-[minmax(min-content,1fr)_minmax(148px,1fr)] @min-[820px]:grid-cols-[minmax(min-content,1fr)_minmax(156px,1fr)] @min-[1000px]:grid-cols-[minmax(min-content,1fr)_minmax(178px,1fr)]"
                  : listing.monthlyPrice
                    ? "@min-[680px]:grid-cols-[minmax(min-content,1fr)_auto_minmax(min-content,1fr)]"
                    : "@min-[680px]:grid-cols-1"
            }`}
          >
            {/* Pricing Columns */}
            <div className="flex w-full min-w-0 flex-nowrap items-stretch gap-3 @min-[680px]:contents xl:gap-5 2xl:gap-7">
              {/* Daily Price */}
              <div className="flex min-w-fit flex-1 flex-col justify-center gap-1">
                {listing.dailyDiscount || listing.dailyOriginalPrice ? (
                  <div className="flex items-center gap-1.5 2xl:gap-(--spacing-space-8)">
                    {listing.dailyDiscount ? (
                      <span className="inline-flex h-5 min-w-9 shrink-0 items-center justify-center rounded-(--radius-4) bg-text-primary px-(--spacing-space-10) font-sans text-xs font-normal leading-[1.1] text-text-inverse">
                        {listing.dailyDiscount}
                      </span>
                    ) : null}
                    {listing.dailyOriginalPrice ? (
                      <span className="whitespace-nowrap text-xs font-normal leading-[1.4] text-text-secondary line-through xl:text-sm 2xl:text-base">
                        {listing.dailyOriginalPrice}
                      </span>
                    ) : null}
                  </div>
                ) : null}
                <div className="flex items-baseline gap-1 whitespace-nowrap">
                  <span className="whitespace-nowrap text-lg font-bold leading-tight tracking-[-0.02em] text-text-primary xl:text-[20px] 2xl:text-2xl 2xl:leading-7.5">
                    {listing.dailyPrice}
                  </span>
                  <span className="shrink-0 text-xs text-text-secondary 2xl:text-sm">
                    {dailyUnit}
                  </span>
                </div>
                <p className="whitespace-nowrap text-xs font-medium leading-[1.2] text-text-secondary 2xl:text-[13px]">
                  {listing.dailyKm}
                </p>
              </div>

              {/* Vertical Divider */}
              {listing.monthlyPrice ? (
                <div
                  aria-hidden="true"
                  className="h-15 w-[0.5px] shrink-0 bg-border-default 2xl:h-18.25"
                />
              ) : null}

              {/* Monthly Price */}
              {listing.monthlyPrice ? (
                <div className="flex min-w-fit flex-1 flex-col justify-center gap-1">
                  {listing.monthlyDiscount || listing.monthlyOriginalPrice ? (
                    <div className="flex items-center gap-1.5 2xl:gap-(--spacing-space-8)">
                      {listing.monthlyDiscount ? (
                        <span className="inline-flex h-5 min-w-9 shrink-0 items-center justify-center rounded-(--radius-4) bg-text-primary px-(--spacing-space-10) font-sans text-xs font-normal leading-[1.1] text-text-inverse">
                          {listing.monthlyDiscount}
                        </span>
                      ) : null}
                      {listing.monthlyOriginalPrice ? (
                        <span className="whitespace-nowrap text-xs font-normal leading-[1.4] text-text-secondary line-through xl:text-sm 2xl:text-base">
                          {listing.monthlyOriginalPrice}
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                  <div className="flex items-baseline gap-1 whitespace-nowrap">
                    <span className="whitespace-nowrap text-lg font-bold leading-tight tracking-[-0.02em] text-text-primary xl:text-[20px] 2xl:text-2xl 2xl:leading-7.5">
                      {listing.monthlyPrice}
                    </span>
                    <span className="shrink-0 text-xs text-text-secondary 2xl:text-sm">
                      {monthlyUnit}
                    </span>
                  </div>
                  <p className="whitespace-nowrap text-xs font-medium leading-[1.2] text-text-secondary 2xl:text-[13px]">
                    {listing.monthlyKm}
                  </p>
                </div>
              ) : null}
            </div>

            {/* Right End Column: Features Checklist */}
            {featuresList.length > 0 ? (
              <ul className="grid w-full grid-cols-2 gap-x-3 gap-y-1 @min-[680px]:w-full @min-[680px]:grid-cols-1 @min-[680px]:justify-items-start @min-[680px]:gap-y-0.5">
                {featuresList.map((feature, index) => (
                  <li
                    key={index}
                    className="flex h-5 min-w-0 items-center gap-1.5 text-[12px] font-medium leading-[1.1] text-text-secondary 2xl:text-[13px]"
                  >
                    <CheckIcon className="size-3.5 shrink-0 text-text-secondary 2xl:size-4" />
                    <span className="min-w-0 truncate">{feature}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {/* Row 3: Call + WhatsApp + Dealer Avatar + Location */}
          <div className="flex items-center gap-(--spacing-space-6)">
            <Button
              type="button"
              variant="outline-brand"
              size="icon-text-sm"
              className="h-10 min-w-0 flex-1 gap-(--spacing-space-8) rounded-(--radius-999) border px-3 py-(--spacing-space-10) 2xl:pe-(--spacing-space-24) 2xl:ps-(--spacing-space-20)"
              onClick={() => setContactModal("call")}
            >
              <Image
                unoptimized
                src="/icons/phone.svg"
                alt={phoneIconAlt}
                width={20}
                height={20}
                aria-hidden="true"
                className="size-5 shrink-0"
              />
              <span className="min-w-0 truncate">{listing.callLabel}</span>
            </Button>

            <Button
              type="button"
              variant="whatsapp-outline"
              size="icon-text-sm"
              className="h-10 min-w-0 flex-1 gap-(--spacing-space-8) rounded-(--radius-999) border px-3 py-(--spacing-space-10) 2xl:pe-(--spacing-space-24) 2xl:ps-(--spacing-space-20)"
              onClick={() => setContactModal("whatsapp")}
            >
              <Image
                unoptimized
                src="/icons/whatsapp.svg"
                alt={whatsappIconAlt}
                width={20}
                height={20}
                aria-hidden="true"
                className="size-5 shrink-0"
              />
              <span className="min-w-0 truncate">{listing.whatsappLabel}</span>
            </Button>

            {/* Dealer Avatar (40 x 40) + Location */}
            <div className="flex shrink-0 items-center gap-(--spacing-space-6)">
              {listing.dealerHref ? (
                <Link
                  href={listing.dealerHref}
                  aria-label={listing.dealerName}
                  title={listing.dealerName}
                  className="group/dealer flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-(--radius-999) border border-border-default bg-background-primary p-1 transition-colors hover:border-primary hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  {listing.dealerLogoUrl ? (
                    <Image
                      src={listing.dealerLogoUrl}
                      alt={listing.dealerName}
                      width={36}
                      height={36}
                      className="size-full object-contain"
                    />
                  ) : (
                    <span className="text-xs font-semibold text-text-primary transition-colors group-hover/dealer:text-primary">
                      {listing.dealerName.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </Link>
              ) : (
                <div
                  title={listing.dealerName}
                  className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-(--radius-999) border border-border-default bg-background-primary p-1 transition-colors hover:border-primary hover:bg-primary/10"
                >
                  {listing.dealerLogoUrl ? (
                    <Image
                      src={listing.dealerLogoUrl}
                      alt={listing.dealerName}
                      width={36}
                      height={36}
                      className="size-full object-contain"
                    />
                  ) : (
                    <span className="text-xs font-semibold text-text-primary transition-colors hover:text-primary">
                      {listing.dealerName.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
              )}

              {listing.locationLabel ? (
                <span className="inline-flex h-5 max-w-24 min-w-0 items-center gap-1 text-[13px] font-medium leading-[1.1] text-text-secondary 2xl:max-w-29">
                  <MapPin className="size-4 shrink-0 text-text-secondary" />
                  <span className="min-w-0 truncate">
                    {listing.locationLabel}
                  </span>
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </article>
      {contactModalNode}
    </>
  );
}
