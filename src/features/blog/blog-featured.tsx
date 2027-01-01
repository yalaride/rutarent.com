"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import { ArrowRightIcon } from "@/components/icons";
import type { BlogCard } from "@/domain/sanity/blog";
import { Link } from "@/i18n/navigation";

type BlogFeaturedProps = {
  slides: BlogCard[];
  featuredLabel: string;
  readGuideLabel: string;
};

export function BlogFeatured({
  slides,
  featuredLabel,
  readGuideLabel,
}: BlogFeaturedProps) {
  const [index, setIndex] = useState(0);
  const slide = slides[index];

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  if (!slide) return null;

  return (
    <div className="flex w-full flex-col gap-4">
      <Link
        href={slide.href}
        className="group relative block min-h-64 overflow-hidden rounded-(--radius-24) sm:min-h-80 lg:min-h-97"
      >
        <Image
          src={slide.image}
          alt={slide.title}
          fill
          priority
          sizes="(max-width: 1023px) 100vw, 52vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.08)_0%,rgba(0,0,0,0.18)_42%,rgba(0,0,0,0.78)_100%)]"
        />
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-3 p-5 sm:p-7">
          <span className="rounded-full bg-background-primary/95 px-3 py-1 text-caption font-medium text-text-primary">
            {featuredLabel}
          </span>
          <h2 className="max-w-xl text-[22px] leading-tight font-semibold text-text-inverse sm:text-[28px]">
            {slide.title}
          </h2>
          <p className="line-clamp-2 max-w-xl text-body-small text-text-inverse/90 sm:text-body">
            {slide.excerpt}
          </p>
          <span className="inline-flex items-center gap-1 text-body-small font-medium text-text-inverse">
            {readGuideLabel}
            <ArrowRightIcon className="size-4 rtl:rotate-180" />
          </span>
        </div>
      </Link>

      {slides.length > 1 ? (
        <div className="flex items-center justify-center gap-2">
          {slides.map((item, slideIndex) => (
            <button
              key={item.slug}
              type="button"
              aria-label={item.title}
              aria-current={slideIndex === index ? "true" : undefined}
              className={
                slideIndex === index
                  ? "h-2 w-6 rounded-full bg-primary"
                  : "size-2 rounded-full bg-border-default"
              }
              onClick={() => setIndex(slideIndex)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
