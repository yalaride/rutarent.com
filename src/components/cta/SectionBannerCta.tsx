import Link from "next/link";

import LayoutWrapper from "@/components/layout/LayoutWrapper";

interface SectionBannerCtaProps {
  title: string;
  description: string;
  buttonLabel?: string;
  href?: string;
  titleClassName?: string;
}

export function SectionBannerCta({
  title,
  description,
  buttonLabel,
  href,
  titleClassName,
}: SectionBannerCtaProps) {
  return (
    <section className="w-full bg-background-primary py-(--spacing-space-20)">
      <LayoutWrapper>
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-(--spacing-space-24) rounded-(--radius-16) border border-border-default bg-background-section p-(--spacing-space-24) md:flex-row md:items-center md:p-(--spacing-space-40) lg:min-h-35.5 lg:gap-15">
          <div className="flex w-full max-w-139.5 flex-col gap-(--spacing-space-8) text-start">
            <h2
              className={
                titleClassName ??
                "text-(length:--text-h3) leading-[1.26] font-semibold tracking-[-0.02em] text-text-inverse"
              }
            >
              {title}
            </h2>
            <p className="text-(length:--text-body) leading-(--text-body--line-height) font-normal tracking-normal text-text-inverse">
              {description}
            </p>
          </div>

          {buttonLabel && href ? (
            <Link
              href={href}
              className="inline-flex h-(--spacing-dim-48) w-fit shrink-0 items-center justify-center gap-(--spacing-space-10) rounded-(--radius-999) bg-primary px-(--spacing-space-24) py-(--spacing-space-10) text-(length:--text-body) leading-(--text-body--line-height) font-medium whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary/90"
            >
              {buttonLabel}
            </Link>
          ) : null}
        </div>
      </LayoutWrapper>
    </section>
  );
}
