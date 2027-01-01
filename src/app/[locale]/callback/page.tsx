import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { isLocale } from "@/domain/geo/locales";
import { AuthCallback } from "@/features/auth/auth-callback";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Auth" });
  return {
    title: { absolute: `${t("signInTitle")} · RutaRent` },
    robots: { index: false, follow: false },
  };
}

export default function CallbackPage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background-primary" />}>
      <CallbackContent params={params} />
    </Suspense>
  );
}

async function CallbackContent({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  return <AuthCallback />;
}
