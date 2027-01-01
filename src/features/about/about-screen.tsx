import {
  CarFrontIcon,
  CircleCheckIcon,
  Columns3Icon,
  LayoutGridIcon,
  PhoneIcon,
} from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";

import LayoutWrapper from "@/components/layout/LayoutWrapper";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

const STEPS = [
  { id: "explore", Icon: LayoutGridIcon },
  { id: "compare", Icon: Columns3Icon },
  { id: "contact", Icon: PhoneIcon },
  { id: "confirm", Icon: CarFrontIcon },
] as const;

export async function AboutScreen() {
  const t = await getTranslations("AboutUs");

  return (
    <div className="w-full flex-1 bg-background-primary font-sans text-text-primary">
      <section className="w-full bg-background-primary py-10 sm:py-14 lg:py-16">
        <LayoutWrapper>
          <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="flex max-w-140 flex-col items-start gap-5">
              <h1 className="text-[32px] leading-[1.16] font-semibold tracking-[-0.02em] text-text-primary sm:text-[40px] lg:text-[48px]">
                {t("heroTitle")}
              </h1>
              <p className="text-body leading-normal text-text-secondary">
                {t("heroBody")}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button asChild size="sm" className="h-11 px-5">
                  <Link href="/">{t("browseRentals")}</Link>
                </Button>
                <Button asChild variant="outline" size="sm" className="h-11 px-5">
                  <Link href="/list-your-rental">{t("listYourFleet")}</Link>
                </Button>
              </div>
            </div>
            <div className="relative h-110 w-full overflow-hidden rounded-[24px]">
              <Image
                src="/about-us/Hero Visual.svg"
                alt={t("heroImageAlt")}
                fill
                priority
                sizes="(max-width: 1023px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </LayoutWrapper>
      </section>

      <section className="w-full bg-background-primary py-10 sm:py-14 lg:py-16">
        <LayoutWrapper>
          <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-start lg:gap-20">
            <h2 className="w-full max-w-115 shrink-0 text-[28px] leading-[1.2] font-semibold tracking-[-0.02em] text-text-primary sm:text-[36px]">
              {t("marketplaceTitle")}
            </h2>
            <p className="min-w-0 flex-1 text-body leading-[1.6] text-text-secondary">
              {t("marketplaceBody")}
            </p>
          </div>
          <div className="relative mt-8 aspect-1280/360 w-full overflow-hidden rounded-[24px] sm:mt-10">
            <Image
              src="/about-us/Image Placeholder.svg"
              alt={t("marketplaceImageAlt")}
              fill
              sizes="(max-width: 1440px) 100vw, 1280px"
              className="object-cover"
            />
          </div>
        </LayoutWrapper>
      </section>

      <section className="w-full bg-background-primary py-10 sm:py-14 lg:py-16">
        <LayoutWrapper>
          <div className="flex flex-col gap-8">
            <div className="flex max-w-180 flex-col items-start gap-3">
              <h2 className="text-[28px] leading-[1.2] font-semibold tracking-[-0.02em] text-text-primary sm:text-[36px]">
                {t("stepsTitle")}
              </h2>
              <p className="text-body leading-normal text-text-secondary">
                {t("stepsBody")}
              </p>
            </div>
            <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map(({ id, Icon }) => (
                <article
                  key={id}
                  className="flex min-h-52 flex-col rounded-2xl border border-border-subtle bg-white p-5"
                >
                  <span className="mb-8 flex size-10 items-center justify-center rounded-xl bg-background-secondary text-primary">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="text-body-large font-semibold text-text-primary">
                    {t(`steps.${id}.title`)}
                  </h3>
                  <p className="mt-2 text-body-small leading-normal text-text-secondary">
                    {t(`steps.${id}.body`)}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </LayoutWrapper>
      </section>

      <section className="w-full bg-background-primary py-10 sm:py-14 lg:pb-16">
        <LayoutWrapper>
          <div className="flex flex-col items-start gap-8">
            <h2 className="text-start text-[28px] leading-[1.2] font-semibold tracking-[-0.02em] text-text-primary sm:text-[36px]">
              {t("audienceTitle")}
            </h2>
            <div className="grid w-full grid-cols-1 gap-5 lg:grid-cols-2">
              <article className="flex flex-col rounded-3xl border border-border-subtle bg-white p-6 sm:p-8">
                <span className="mb-4 w-fit rounded-full bg-background-secondary px-3 py-1 text-caption font-medium text-primary">
                  {t("renters.badge")}
                </span>
                <h3 className="text-[24px] leading-[1.26] font-semibold tracking-[-0.02em] text-text-primary">
                  {t("renters.title")}
                </h3>
                <ul className="mt-5 flex flex-col gap-3">
                  {(["one", "two", "three"] as const).map((key) => (
                    <li
                      key={key}
                      className="flex items-start gap-2 text-body text-text-secondary"
                    >
                      <CircleCheckIcon
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden
                      />
                      {t(`renters.points.${key}`)}
                    </li>
                  ))}
                </ul>
                {/*
                <Button asChild className="mt-8 h-12 w-full">
                  <Link href="/list-your-rental">{t("viewDealerPlans")}</Link>
                </Button>
                */}
              </article>

              <article className="flex flex-col rounded-3xl bg-primary p-6 text-white sm:p-8">
                <span className="mb-4 w-fit rounded-full bg-white/15 px-3 py-1 text-caption font-medium text-white">
                  {t("dealers.badge")}
                </span>
                <h3 className="text-[24px] leading-[1.26] font-semibold tracking-[-0.02em] text-white">
                  {t("dealers.title")}
                </h3>
                <ul className="mt-5 flex flex-col gap-3">
                  {(["one", "two", "three"] as const).map((key) => (
                    <li
                      key={key}
                      className="flex items-start gap-2 text-body text-white/90"
                    >
                      <CircleCheckIcon
                        className="mt-0.5 size-4 shrink-0 text-white"
                        aria-hidden
                      />
                      {t(`dealers.points.${key}`)}
                    </li>
                  ))}
                </ul>
                {/*
                <Button
                  asChild
                  variant="outline"
                  className="mt-8 h-12 w-full border-white bg-white text-primary hover:bg-white/90 hover:text-primary"
                >
                  <Link href="/list-your-rental">{t("viewDealerPlans")}</Link>
                </Button>
                */}
              </article>
            </div>
          </div>
        </LayoutWrapper>
      </section>
    </div>
  );
}
