"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import LayoutWrapper from "@/components/layout/LayoutWrapper";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";

export interface PopularCityItem {
  slug: string;
  name: string;
  href: string;
  image?: string;
  carCount?: number;
}

interface PopularCitiesSliderProps {
  countryName: string;
  cities: PopularCityItem[];
  /** Optional fallback subtitle when carCount is not provided */
  fallbackSubtitle?: string;
}

const DEFAULT_CARD_WIDTH = 311;
const CARD_GAP = 12;

// Make sure these match the exact filenames inside your public/ folder
const FALLBACK_CITY_IMAGES = [
  "/popular-city/image-1.jpg",
  "/popular-city/image-2.jpg",
  "/popular-city/image-3.jpg",
  "/popular-city/image-4.jpg",
] as const;

export function PopularCitiesSlider({
  countryName,
  cities,
  fallbackSubtitle,
}: PopularCitiesSliderProps) {
  const t = useTranslations("Cities");
  const headingId = useId();
  const trackRef = useRef<HTMLUListElement>(null);

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const updateScrollButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;

    const maxScroll = el.scrollWidth - el.clientWidth;
    const currentScroll = Math.abs(el.scrollLeft);

    setCanScrollPrev(currentScroll > 2);
    setCanScrollNext(maxScroll > 2 && currentScroll < maxScroll - 2);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    updateScrollButtons();

    if (!el) return;

    const observer = new ResizeObserver(() => updateScrollButtons());
    observer.observe(el);
    window.addEventListener("resize", updateScrollButtons);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateScrollButtons);
    };
  }, [cities.length, updateScrollButtons]);

  if (cities.length === 0) {
    return null;
  }

  const handleScroll = (direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;

    const firstCard = el.querySelector("li");
    const cardWidth = firstCard
      ? firstCard.getBoundingClientRect().width
      : DEFAULT_CARD_WIDTH;
    const isRtl = getComputedStyle(el).direction === "rtl";
    const step = cardWidth + CARD_GAP;
    const delta = (direction === "next" ? 1 : -1) * (isRtl ? -step : step);

    el.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <LayoutWrapper>
      <section aria-labelledby={headingId} className="mt-6 w-full md:mt-10">
        {/* Header Row: 30px height on mobile, 43px on tablet+ */}
        <div className="flex min-h-7.5 items-center justify-between gap-4 sm:min-h-10.75">
          <h2
            id={headingId}
            className="text-[24px] font-semibold leading-[1.26] text-text-primary ltr:tracking-[-0.02em] sm:text-[36px] sm:leading-[1.2]"
          >
            {t("sliderTitle", { country: countryName })}
          </h2>

          {/* Slider Controls: removed on mobile & tablet, visible on desktop (lg+) */}
          <div className="hidden shrink-0 items-center gap-(--spacing-space-6) lg:flex">
            <button
              type="button"
              onClick={() => handleScroll("prev")}
              disabled={!canScrollPrev}
              aria-label={t("previousSlide")}
              className="flex h-(--spacing-dim-40) w-(--spacing-dim-40) items-center justify-center rounded-(--radius-999) border border-border-default bg-background-primary text-text-primary transition-colors hover:border-text-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeftIcon className="size-4 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => handleScroll("next")}
              disabled={!canScrollNext}
              aria-label={t("nextSlide")}
              className="flex h-(--spacing-dim-40) w-(--spacing-dim-40) items-center justify-center rounded-(--radius-999) border border-border-default bg-background-primary text-text-primary transition-colors hover:border-text-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRightIcon className="size-4 rtl:rotate-180" />
            </button>
          </div>
        </div>

        {/* Slider Track: 311x200 cards, gap 12px, touch scroll on mobile & tablet */}
        <ul
          ref={trackRef}
          onScroll={updateScrollButtons}
          className="-me-4 mt-4 flex h-50 touch-pan-x snap-x snap-mandatory gap-(--spacing-space-12) overflow-x-auto scroll-smooth pe-4 scrollbar-none sm:-me-5 sm:pe-5 lg:me-0 lg:pe-0 [&::-webkit-scrollbar]:hidden"
        >
          {cities.map((city, index) => {
            const fallbackImage =
              FALLBACK_CITY_IMAGES[index % FALLBACK_CITY_IMAGES.length];
            const imageSrc =
              city.image && !failedImages[city.slug]
                ? city.image
                : fallbackImage;

            return (
              <li
                key={city.slug}
                className="h-50 w-77.75 shrink-0 snap-start lg:w-[calc((100%-36px)/4)]"
              >
                <Link
                  href={city.href}
                  className="group relative flex h-full w-full flex-col justify-end overflow-hidden rounded-(--radius-16) bg-background-section p-(--spacing-space-20)"
                >
                  <Image
                    src={imageSrc}
                    alt={city.name}
                    fill
                    sizes="(max-width: 1023px) 311px, 25vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    onError={() => {
                      if (imageSrc !== fallbackImage) {
                        setFailedImages((prev) => ({
                          ...prev,
                          [city.slug]: true,
                        }));
                      }
                    }}
                  />

                  {/* Gradient overlay: 180deg, transparent 50% -> #000000 100% */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_50%,#000000_100%)]"
                  />

                  {/* Card Text Block: 271px width, 25px title height */}
                  <div className="relative z-10 flex w-full max-w-67.75 flex-col gap-0">
                    <span className="h-6.25 truncate text-[20px] font-semibold leading-[1.26] text-text-inverse ltr:tracking-[-0.02em]">
                      {city.name}
                    </span>
                    <span className="h-6.25 truncate text-[16px] font-normal leading-normal tracking-normal text-text-inverse">
                      {typeof city.carCount === "number"
                        ? t("carsAvailable", { count: city.carCount })
                        : (fallbackSubtitle ?? countryName)}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </LayoutWrapper>
  );
}
