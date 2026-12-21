import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { isLocale } from "@/domain/geo/locales";
import { ProfileScreen } from "@/features/profile/profile-screen";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Profile" });
  return { title: { absolute: `${t("metaTitle")} · RutaRent` } };
}

export default function ProfilePage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="min-h-[50vh] bg-background-primary" />}>
      <ProfileContent params={params} />
    </Suspense>
  );
}

async function ProfileContent({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  return <ProfileScreen />;
}
