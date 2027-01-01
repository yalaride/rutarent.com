import Image from "next/image";
import { getTranslations } from "next-intl/server";

import LayoutWrapper from "@/components/layout/LayoutWrapper";
import { isLocale, type AppLocale } from "@/domain/geo/locales";
import type { BlogArticle, BlogBodyBlock } from "@/domain/sanity/blog";
import { BlogBreadcrumb } from "@/features/blog/blog-breadcrumb";
import { BlogFaqSection } from "@/features/blog/blog-faq";
import { BlogAuthorAvatar, BlogPostCard } from "@/features/blog/blog-post-card";
import { BlogToc } from "@/features/blog/blog-toc";
import { Link } from "@/i18n/navigation";
import { listBlogCards } from "@/server/sanity/present-blog";
import { JsonLd } from "@/server/seo/JsonLd";
import { faqJsonLd } from "@/server/seo/metadata";

function ArticleBody({
  blocks,
  excerpt,
}: {
  blocks: BlogBodyBlock[];
  excerpt: string;
}) {
  if (blocks.length === 0) {
    return <p className="text-body leading-normal text-text-secondary">{excerpt}</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          const Tag = block.level === 2 ? "h2" : "h3";
          return (
            <Tag
              key={block.id}
              id={block.id}
              className={
                block.level === 2
                  ? "scroll-mt-24 pt-4 text-[24px] leading-snug font-semibold tracking-[-0.02em] text-text-primary sm:text-[28px]"
                  : "scroll-mt-24 pt-2 text-[20px] leading-snug font-semibold tracking-[-0.02em] text-text-primary"
              }
            >
              {block.text}
            </Tag>
          );
        }

        if (block.type === "list") {
          const List = block.style === "number" ? "ol" : "ul";
          return (
            <List
              key={`list-${index}`}
              className={
                block.style === "number"
                  ? "list-decimal space-y-2 ps-5 text-body leading-normal text-text-secondary"
                  : "list-disc space-y-2 ps-5 text-body leading-normal text-text-secondary"
              }
            >
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </List>
          );
        }

        if (block.type === "image") {
          return (
            <div
              key={`image-${index}-${block.src}`}
              className="relative my-2 aspect-16/10 overflow-hidden rounded-(--radius-16)"
            >
              <Image
                src={block.src}
                alt={block.alt}
                fill
                sizes="(max-width: 1023px) 100vw, 760px"
                className="object-cover"
              />
            </div>
          );
        }

        return (
          <p
            key={`p-${index}-${block.text.slice(0, 24)}`}
            className="text-body leading-normal text-text-secondary"
          >
            {block.text}
          </p>
        );
      })}
    </div>
  );
}

export async function BlogArticleScreen({
  locale,
  article,
}: {
  locale: AppLocale;
  article: BlogArticle;
}) {
  const t = await getTranslations({ locale, namespace: "Blog" });
  const headings = article.body.flatMap((block) =>
    block.type === "heading" && block.level === 2
      ? [{ id: block.id, text: block.text }]
      : [],
  );
  const related = (await listBlogCards())
    .filter(
      (post) =>
        post.categorySlug === article.categorySlug &&
        post.slug !== article.slug &&
        post.countryCode === article.countryCode,
    )
    .slice(0, 3);
  const categoryHref = `/blog/category/${encodeURIComponent(article.categorySlug)}`;
  const faqSubtitle = article.faqIntro || t("page.faqSubtitle");

  return (
    <div className="w-full flex-1 bg-background-primary font-sans text-text-primary">
      {article.faqs.length > 0 ? (
        <JsonLd data={faqJsonLd(article.faqs, isLocale(locale) ? locale : undefined)} />
      ) : null}
      <LayoutWrapper className="py-6 sm:py-8">
        <BlogBreadcrumb
          label={t("page.breadcrumb")}
          items={[
            { href: "/", label: t("page.home") },
            { href: "/blog", label: t("page.metaTitle") },
            { href: categoryHref, label: article.categoryTitle },
          ]}
        />

        <div className="relative mt-5 min-h-72 overflow-hidden rounded-(--radius-24) sm:min-h-88 lg:min-h-105">
          <Image
            src={article.image}
            alt={article.title}
            fill
            priority
            sizes="(max-width: 1440px) 100vw, 1280px"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.08)_0%,rgba(0,0,0,0.22)_40%,rgba(0,0,0,0.78)_100%)]"
          />
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-3 p-5 sm:p-8">
            <span className="rounded-full bg-background-primary/95 px-3 py-1 text-caption font-medium text-text-primary">
              {article.categoryTitle}
            </span>
            <h1 className="max-w-3xl text-[28px] leading-[1.16] font-semibold tracking-[-0.02em] text-text-inverse sm:text-[36px] lg:text-[40px]">
              {article.title}
            </h1>
            <p className="max-w-2xl text-body-small text-text-inverse/90 sm:text-body">
              {article.excerpt}
            </p>
            <Link href={`/blog/author/${article.authorSlug}`} className="flex items-center gap-2 pt-1">
              <BlogAuthorAvatar
                name={article.authorName}
                image={article.authorImage}
                size="md"
              />
              <p className="text-body-small text-text-inverse">
                {article.authorName}
                <span className="text-text-inverse/80"> · {t("page.authorRole")}</span>
              </p>
            </Link>
          </div>
        </div>

        <div className="mt-8 grid items-start gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-12">
          <article className="order-2 min-w-0 lg:order-1">
            <ArticleBody blocks={article.body} excerpt={article.excerpt} />
          </article>
          <aside className="order-1 lg:sticky lg:top-8 lg:order-2">
            <BlogToc
              headings={headings}
              title={t("page.inThisGuide")}
              shareLabel={t("page.share")}
              copyLabel={t("page.copyLink")}
              copiedLabel={t("page.copied")}
            />
          </aside>
        </div>

        <BlogFaqSection
          items={article.faqs}
          title={t("page.faqTitle")}
          subtitle={faqSubtitle}
        />
      </LayoutWrapper>

      {related.length > 0 ? (
        <section className="mt-4 bg-background-secondary py-12 sm:py-16">
          <LayoutWrapper>
            <h2 className="mb-6 text-[24px] font-semibold tracking-[-0.02em] text-text-primary sm:text-[32px]">
              {t("page.moreInCategory", { category: article.categoryTitle })}
            </h2>
            <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((post) => (
                <li key={post.slug}>
                  <BlogPostCard
                    post={post}
                    byAuthor={t("page.byAuthor", { name: post.authorName })}
                    avatarClassName="bg-background-primary"
                  />
                </li>
              ))}
            </ul>
          </LayoutWrapper>
        </section>
      ) : null}
    </div>
  );
}
