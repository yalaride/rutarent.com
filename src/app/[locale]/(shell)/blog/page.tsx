import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { isLocale } from "@/domain/geo/locales";
import { BlogHome } from "@/features/blog/blog-home";
import { redirect } from "@/i18n/navigation";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string | string[]; category?: string | string[] }>;
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Blog" });
  return { title: { absolute: `${t("page.metaTitle")} · RutaRent` } };
}

export default function BlogPage({ params, searchParams }: PageProps) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background-primary" />}>
      <BlogContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function BlogContent({ params, searchParams }: PageProps) {
  const [{ locale }, raw] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const category = first(raw.category)?.trim();
  if (category) {
    redirect({
      href: `/blog/category/${encodeURIComponent(category)}`,
      locale,
    });
  }

  return <BlogHome locale={locale} q={first(raw.q)} />;
}
