import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { isLocale } from "@/domain/geo/locales";
import { AboutScreen } from "@/features/about/about-screen";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "AboutUs" });
  return { title: { absolute: `${t("metaTitle")} · RutaRent` } };
}

export default function AboutUsPage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="min-h-[50vh] bg-background-primary" />}>
      <AboutContent params={params} />
    </Suspense>
  );
}

async function AboutContent({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  return <AboutScreen />;
}
