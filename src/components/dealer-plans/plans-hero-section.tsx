import Image from "next/image";
import { useTranslations } from "next-intl";

import { BusinessSignupDialog } from "@/components/dealer-plans/business-signup-dialog";
import LayoutWrapper from "@/components/layout/LayoutWrapper";

export function PlansHeroSection() {
  const t = useTranslations("DealerPlans");

  return (
    <section className="relative flex min-h-110 w-full items-center overflow-hidden bg-background-primary md:min-h-125 lg:aspect-1440/540 lg:max-h-160">
      {/* Full-width Hero Background */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <Image
          src="/dealer-plans/hero.png"
          alt="Audi RS7"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_65%] md:object-[right_55%]"
        />

        {/* Left dark gradient for text readability */}
        <div className="absolute inset-0 bg-linear-to-r from-black/80 via-black/35 to-transparent" />

        {/* Subtle top gradient for navbar links */}
        <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/50 to-transparent" />
      </div>

      {/* Inner Content Constrained by LayoutWrapper */}
      <LayoutWrapper>
        <div className="relative z-10 w-full pt-28 pb-12 md:pt-36 lg:py-24">
          <div className="w-full text-start lg:max-w-147.25">
            <h1 className="text-[36px] leading-[1.1] font-semibold tracking-[-0.02em] text-text-inverse md:text-[48px] lg:text-[60px]">
              {t("hero.title")}
            </h1>
            <p className="mt-4 max-w-147.25 text-[16px] leading-normal font-normal text-text-inverse/90">
              {t("hero.subtitle")}
            </p>
            <BusinessSignupDialog />
          </div>
        </div>
      </LayoutWrapper>
    </section>
  );
}
