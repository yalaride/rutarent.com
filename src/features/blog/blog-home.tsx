import Image from "next/image";
import { ChevronRightIcon, SearchIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import LayoutWrapper from "@/components/layout/LayoutWrapper";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/domain/geo/locales";
import { BlogBreadcrumb } from "@/features/blog/blog-breadcrumb";
import { BlogFeatured } from "@/features/blog/blog-featured";
import { BlogPostCard } from "@/features/blog/blog-post-card";
import { getPathname, Link } from "@/i18n/navigation";
import {
  blogCategories,
  filterBlogCards,
  listBlogCards,
} from "@/server/sanity/present-blog";

export async function BlogHome({
  locale,
  q,
}: {
  locale: AppLocale;
  q?: string;
}) {
  const t = await getTranslations({ locale, namespace: "Blog" });
  const posts = await listBlogCards();
  const categories = blogCategories(posts);
  const filtered = filterBlogCards(posts, q);
  const featured = posts.filter((post) => post.featured);
  const hasFilters = Boolean(q?.trim());

  return (
    <div className="w-full flex-1 bg-background-primary font-sans text-text-primary">
      <LayoutWrapper className="pt-6 sm:pt-8">
        <BlogBreadcrumb
          label={t("page.breadcrumb")}
          items={[
            { href: "/", label: t("page.home") },
            { label: t("page.metaTitle") },
          ]}
        />
      </LayoutWrapper>
      <section className="w-full py-8 sm:py-12 lg:py-16">
        <LayoutWrapper>
          <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="flex max-w-xl flex-col gap-5">
              <h1 className="text-[32px] leading-[1.16] font-semibold tracking-[-0.02em] text-text-primary sm:text-[40px] lg:text-[48px]">
                {t("page.heroTitle")}
              </h1>
              <p className="text-body leading-normal text-text-secondary">
                {t("page.heroSubtitle")}
              </p>
              <form
                action={getPathname({ href: "/blog", locale })}
                method="get"
                className="flex w-full flex-col gap-3 sm:flex-row"
              >
                <label className="relative min-w-0 flex-1">
                  <span className="sr-only">{t("page.searchPlaceholder")}</span>
                  <SearchIcon
                    aria-hidden="true"
                    className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-text-secondary"
                  />
                  <input
                    type="search"
                    name="q"
                    defaultValue={q}
                    placeholder={t("page.searchPlaceholder")}
                    className="h-12 w-full rounded-full border border-border-subtle bg-background-primary pe-4 ps-11 text-body text-text-primary outline-none placeholder:text-text-disabled focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary"
                  />
                </label>
                <Button type="submit" size="sm" className="h-12 px-6">
                  {t("page.search")}
                </Button>
              </form>
            </div>

            {!hasFilters && featured.length > 0 ? (
              <BlogFeatured
                slides={featured}
                featuredLabel={t("page.featuredGuide")}
                readGuideLabel={t("page.readGuide")}
              />
            ) : null}
          </div>
        </LayoutWrapper>
      </section>

      {categories.length > 0 ? (
        <section className="w-full pb-10 sm:pb-14">
          <LayoutWrapper>
            <h2 className="mb-6 text-[24px] font-semibold tracking-[-0.02em] text-text-primary sm:text-[32px]">
              {t("page.browseByCategory")}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={item.href}
                    className="flex items-center gap-3 rounded-(--radius-16) border border-border-subtle bg-background-primary px-3 py-3 transition-colors hover:border-primary"
                  >
                    <span className="relative size-12 shrink-0 overflow-hidden rounded-(--radius-12) bg-background-secondary">
                      {item.image ? (
                        <Image src={item.image} alt="" fill sizes="48px" className="object-cover" />
                      ) : null}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-body font-medium text-text-primary">
                      {item.title}
                    </span>
                    <ChevronRightIcon className="size-5 shrink-0 text-text-secondary rtl:rotate-180" />
                  </Link>
                </li>
              ))}
            </ul>
          </LayoutWrapper>
        </section>
      ) : null}

      <section className="w-full pb-16 sm:pb-20">
        <LayoutWrapper>
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-text-primary sm:text-[32px]">
              {t("page.allArticles")}
            </h2>
            <p className="text-body-small text-text-secondary">
              {t("page.articleCount", { count: filtered.length })}
            </p>
          </div>

          {filtered.length === 0 ? (
            <p className="text-body text-text-secondary">
              {hasFilters ? t("page.empty") : t("page.countryEmpty")}
            </p>
          ) : (
            <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((post) => (
                <li key={post.slug}>
                  <BlogPostCard
                    post={post}
                    byAuthor={t("page.byAuthor", { name: post.authorName })}
                    readMore={t("page.readMore")}
                  />
                </li>
              ))}
            </ul>
          )}
        </LayoutWrapper>
      </section>
    </div>
  );
}
