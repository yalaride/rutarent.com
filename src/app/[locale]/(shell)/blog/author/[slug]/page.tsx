import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { isLocale } from "@/domain/geo/locales";
import { BlogAuthorScreen } from "@/features/blog/blog-author";
import { getBlogAuthor, listBlogAuthorSlugs } from "@/server/sanity/present-blog";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await listBlogAuthorSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const author = await getBlogAuthor(slug);
  if (!author) return {};
  return { title: { absolute: `${author.name} · RutaRent` } };
}

export default function BlogAuthorPage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background-primary" />}>
      <BlogAuthorContent params={params} />
    </Suspense>
  );
}

async function BlogAuthorContent({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const author = await getBlogAuthor(slug);
  if (!author) notFound();
  return <BlogAuthorScreen locale={locale} author={author} />;
}
