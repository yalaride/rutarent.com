import { getTranslations } from "next-intl/server";

import LayoutWrapper from "@/components/layout/LayoutWrapper";
import type { AppLocale } from "@/domain/geo/locales";
import type { BlogCard, BlogCategoryCard } from "@/domain/sanity/blog";
import { BlogBreadcrumb } from "@/features/blog/blog-breadcrumb";
import { BlogPostCard } from "@/features/blog/blog-post-card";

export async function BlogCategoryScreen({
  locale,
  category,
  posts,
}: {
  locale: AppLocale;
  category: BlogCategoryCard;
  posts: BlogCard[];
}) {
  const t = await getTranslations({ locale, namespace: "Blog" });

  return (
    <div className="w-full flex-1 bg-background-primary font-sans text-text-primary">
      <section className="w-full bg-background-secondary py-8 sm:py-10">
        <LayoutWrapper>
          <BlogBreadcrumb
            label={t("page.breadcrumb")}
            items={[
              { href: "/", label: t("page.home") },
              { href: "/blog", label: t("page.metaTitle") },
              { label: category.title },
            ]}
          />
          <h1 className="mt-3 text-[32px] leading-[1.16] font-semibold tracking-[-0.02em] text-text-primary sm:text-[40px]">
            {category.title}
          </h1>
        </LayoutWrapper>
      </section>

      <section className="w-full py-10 sm:py-14">
        <LayoutWrapper>
          {posts.length === 0 ? (
            <p className="text-body text-text-secondary">{t("page.categoryEmpty")}</p>
          ) : (
            <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post, index) => (
                <li key={post.slug}>
                  <BlogPostCard
                    post={post}
                    heading="h2"
                    priority={index === 0}
                    byAuthor={t("page.byAuthor", { name: post.authorName })}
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
