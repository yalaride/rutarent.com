import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { isLocale } from "@/domain/geo/locales";
import { BlogCategoryScreen } from "@/features/blog/blog-category";
import {
  getBlogCategory,
  listAllBlogCategorySlugs,
} from "@/server/sanity/present-blog";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await listAllBlogCategorySlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const result = await getBlogCategory(slug);
  if (!result) return {};
  return { title: { absolute: `${result.category.title} · RutaRent` } };
}

export default function BlogCategoryPage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background-primary" />}>
      <BlogCategoryContent params={params} />
    </Suspense>
  );
}

async function BlogCategoryContent({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const result = await getBlogCategory(slug);
  if (!result) notFound();
  return (
    <BlogCategoryScreen
      locale={locale}
      category={result.category}
      posts={result.posts}
    />
  );
}
