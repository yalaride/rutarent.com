import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon } from "@/components/icons";
import LayoutWrapper from "@/components/layout/LayoutWrapper";
import { isLocale } from "@/domain/geo/locales";
import { listBlogCards } from "@/server/sanity/present-blog";

export async function BlogSection() {
  const t = await getTranslations("Blog");
  const locale = await getLocale();
  const posts = (await listBlogCards()).slice(0, 3);
  if (posts.length === 0) return null;

  const dateLocale = isLocale(locale) ? locale : "en";

  return (
    <LayoutWrapper>
      <section className="flex w-full flex-col gap-6 pt-(--spacing-space-20) pb-6 sm:gap-10 sm:pb-12 lg:min-h-129.75 lg:pb-(--spacing-space-80)">
        <div className="flex w-full flex-col justify-between gap-4 sm:min-h-25.25 sm:flex-row sm:items-end sm:gap-2.5">
          <div className="flex max-w-291.25 flex-1 flex-col gap-2.5">
            <h2 className="text-[24px] font-semibold leading-[1.2] text-text-primary ltr:tracking-[-0.02em] sm:text-[36px]">
              {t("title")}
            </h2>
            <p className="max-w-132.5 text-base font-normal leading-normal text-text-secondary">
              {t("subtitle")}
            </p>
          </div>

          <Button
            variant="outline-brand"
            size="sm"
            className="w-fit shrink-0 rounded-full border-primary"
            asChild
          >
            <Link href="/blog">
              <span>{t("viewAll")}</span>
              <ArrowRightIcon className="size-4 rtl:rotate-180" />
            </Link>
          </Button>
        </div>

        <ul className="flex w-full touch-pan-x snap-x snap-mandatory gap-(--spacing-space-16) overflow-x-auto scroll-smooth scrollbar-none [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-3 lg:overflow-visible">
          {posts.map((post) => (
            <li
              key={post.slug}
              className="h-69.5 w-full shrink-0 snap-start sm:w-104 lg:w-auto"
            >
              <Link
                href={post.href}
                className="group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-(--radius-24) bg-background-section px-6 pt-6 pb-(--spacing-space-20) sm:px-8 sm:pt-8"
              >
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="(max-width: 639px) calc(100vw - 2rem), (max-width: 1023px) 416px, 33vw"
                  className="object-cover transition-transform duration-300"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.68)_0%,rgba(0,0,0,0.12)_48%,rgba(0,0,0,0.72)_100%)]"
                />
                <h3 className="relative z-10 line-clamp-2 min-h-15 max-w-88 text-[22px] font-semibold leading-tight text-text-inverse ltr:tracking-[-0.02em] sm:text-[24px]">
                  {post.title}
                </h3>
                <div className="relative z-10 flex h-8 w-full items-center justify-between gap-2">
                  <span className="truncate text-base font-normal leading-normal text-text-inverse">
                    {t("readTime", {
                      minutes: Math.max(1, Math.round(post.excerpt.length / 180)),
                    })}{" "}
                    •{" "}
                    {new Intl.DateTimeFormat(dateLocale, {
                      month: "short",
                      year: "numeric",
                    }).format(new Date(post.publishedAt))}
                  </span>
                  <ArrowRightIcon className="size-5 shrink-0 text-text-inverse transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </LayoutWrapper>
  );
}
