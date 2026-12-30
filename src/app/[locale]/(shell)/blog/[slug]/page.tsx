import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { isLocale } from "@/domain/geo/locales";
import { BlogArticleScreen } from "@/features/blog/blog-article";
import { getBlogArticle, listAllBlogCards } from "@/server/sanity/present-blog";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const posts = await listAllBlogCards();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const article = await getBlogArticle(slug);
  if (!article) return {};
  return { title: { absolute: `${article.title} · RutaRent` } };
}

export default function BlogArticlePage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background-primary" />}>
      <BlogArticleContent params={params} />
    </Suspense>
  );
}

async function BlogArticleContent({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const article = await getBlogArticle(slug);
  if (!article) notFound();
  return <BlogArticleScreen locale={locale} article={article} />;
}
