import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { SectionBannerCta } from "@/components/cta/SectionBannerCta";
import LandingFaqSection from "@/components/faqs/Landing-Section-faqs";
import { isLocale } from "@/domain/geo/locales";
import { ContactScreen } from "@/features/contact/contact-screen";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Contact" });
  return { title: { absolute: `${t("metaTitle")} · RutaRent` } };
}

export default function ContactPage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="min-h-[50vh] bg-background-primary" />}>
      <ContactContent params={params} />
    </Suspense>
  );
}

async function ContactContent({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const [t, dealerCta] = await Promise.all([
    getTranslations("Contact"),
    getTranslations("DealerPlansCta"),
  ]);

  return (
    <>
      <ContactScreen />
      <LandingFaqSection
        title={t("faqTitle")}
        subtitle={null}
        align="start"
        titleClassName="text-[24px] leading-[1.2] font-semibold tracking-[-0.02em] text-text-primary"
        sectionClassName="bg-background-primary pt-4 pb-10 sm:pt-6 sm:pb-12 lg:pt-8 lg:pb-16"
      />
      <SectionBannerCta
        title={dealerCta("title")}
        description={dealerCta("description")}
        // buttonLabel={t("dealerPlans")}
        // href={`/${locale}/list-your-rental`}
        titleClassName="text-[24px] leading-[1.26] font-semibold tracking-[-0.02em] text-text-inverse"
      />
    </>
  );
}
