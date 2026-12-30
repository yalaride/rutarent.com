import Image from "next/image";
import { getTranslations } from "next-intl/server";

import LayoutWrapper from "@/components/layout/LayoutWrapper";
import type { AppLocale } from "@/domain/geo/locales";
import type { BlogAuthorProfile } from "@/domain/sanity/blog";
import { BlogAuthorPosts } from "@/features/blog/blog-author-posts";

function FacebookMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="size-5 fill-current">
      <path d="M24.5722 2.28516C25.9888 2.28516 27.2001 2.78813 28.2061 3.79408C29.212 4.80004 29.715 6.01135 29.715 7.42801V24.5709C29.715 25.9875 29.212 27.1988 28.2061 28.2048C27.2001 29.2107 25.9888 29.7137 24.5722 29.7137H21.215V19.0887H24.7686L25.3043 14.9459H21.215V12.303C21.215 11.6363 21.3549 11.1363 21.6347 10.803C21.9144 10.4697 22.4591 10.303 23.2686 10.303L25.4472 10.2852V6.58873C24.6972 6.48158 23.6376 6.42801 22.2686 6.42801C20.6496 6.42801 19.3549 6.9042 18.3847 7.85658C17.4144 8.80896 16.9293 10.1542 16.9293 11.8923V14.9459H13.3579V19.0887H16.9293V29.7137H7.42931C6.01265 29.7137 4.80134 29.2107 3.79539 28.2048C2.78943 27.1988 2.28646 25.9875 2.28646 24.5709V7.42801C2.28646 6.01135 2.78943 4.80004 3.79539 3.79408C4.80134 2.78813 6.01265 2.28516 7.42931 2.28516H24.5722Z" />
    </svg>
  );
}

function InstagramMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="size-5 fill-current">
      <path d="M15.999 2.6668C19.6216 2.6668 20.0736 2.68013 21.495 2.7468C22.915 2.81346 23.8816 3.03613 24.7323 3.3668C25.6123 3.70546 26.3536 4.16413 27.095 4.90413C27.7729 5.57066 28.2976 6.37691 28.6323 7.2668C28.9616 8.11613 29.1856 9.08413 29.2523 10.5041C29.315 11.9255 29.3323 12.3775 29.3323 16.0001C29.3323 19.6228 29.319 20.0748 29.2523 21.4961C29.1856 22.9161 28.9616 23.8828 28.6323 24.7335C28.2985 25.6238 27.7738 26.4303 27.095 27.0961C26.4282 27.7739 25.622 28.2985 24.7323 28.6335C23.883 28.9628 22.915 29.1868 21.495 29.2535C20.0736 29.3161 19.6216 29.3335 15.999 29.3335C12.3763 29.3335 11.9243 29.3201 10.503 29.2535C9.08296 29.1868 8.11629 28.9628 7.26562 28.6335C6.37539 28.2994 5.56899 27.7747 4.90296 27.0961C4.22483 26.4297 3.7002 25.6234 3.36563 24.7335C3.03496 23.8841 2.81229 22.9161 2.74563 21.4961C2.68296 20.0748 2.66563 19.6228 2.66563 16.0001C2.66563 12.3775 2.67896 11.9255 2.74563 10.5041C2.81229 9.0828 3.03496 8.11746 3.36563 7.2668C3.69927 6.37637 4.22403 5.56989 4.90296 4.90413C5.56919 4.22577 6.37553 3.7011 7.26562 3.3668C8.11629 3.03613 9.08162 2.81346 10.503 2.7468C11.9243 2.68413 12.3763 2.6668 15.999 2.6668ZM15.999 9.33346C14.2308 9.33346 12.5352 10.0358 11.2849 11.2861C10.0347 12.5363 9.33229 14.232 9.33229 16.0001C9.33229 17.7682 10.0347 19.4639 11.2849 20.7142C12.5352 21.9644 14.2308 22.6668 15.999 22.6668C17.7671 22.6668 19.4628 21.9644 20.713 20.7142C21.9632 19.4639 22.6656 17.7682 22.6656 16.0001C22.6656 14.232 21.9632 12.5363 20.713 11.2861C19.4628 10.0358 17.7671 9.33346 15.999 9.33346ZM24.6656 9.00013C24.6656 8.5581 24.49 8.13418 24.1775 7.82162C23.8649 7.50906 23.441 7.33346 22.999 7.33346C22.5569 7.33346 22.133 7.50906 21.8204 7.82162C21.5079 8.13418 21.3323 8.5581 21.3323 9.00013C21.3323 9.44216 21.5079 9.86608 21.8204 10.1786C22.133 10.4912 22.5569 10.6668 22.999 10.6668C23.441 10.6668 23.8649 10.4912 24.1775 10.1786C24.49 9.86608 24.6656 9.44216 24.6656 9.00013ZM15.999 12.0001C17.0598 12.0001 18.0772 12.4216 18.8274 13.1717C19.5775 13.9218 19.999 14.9393 19.999 16.0001C19.999 17.061 19.5775 18.0784 18.8274 18.8286C18.0772 19.5787 17.0598 20.0001 15.999 20.0001C14.9381 20.0001 13.9207 19.5787 13.1705 18.8286C12.4204 18.0784 11.999 17.061 11.999 16.0001C11.999 14.9393 12.4204 13.9218 13.1705 13.1717C13.9207 12.4216 14.9381 12.0001 15.999 12.0001Z" />
    </svg>
  );
}

function LinkedinMark() {
  return (
    <svg
      viewBox="0 0 26.6667 26.6667"
      aria-hidden="true"
      className="size-5 fill-current"
    >
      <path d="M22.3814 26.4278H4.46892C2.10379 26.4278 0.179688 24.5078 0.179688 22.1475V4.28015C0.179688 1.91981 2.10379 -0.000195313 4.46892 -0.000195313H22.3814C24.7458 -0.000195313 26.6699 1.91981 26.6699 4.28015V22.1482C26.6699 24.5085 24.7458 26.4278 22.3814 26.4278ZM9.1308 21.848H9.13627V10.4484H5.5896V21.848H9.13011H9.1308ZM7.36054 8.89143C7.6302 8.89179 7.89728 8.83894 8.14648 8.73591C8.39568 8.63289 8.62211 8.4817 8.81279 8.29102C9.00346 8.10035 9.15465 7.87392 9.25768 7.62472C9.3607 7.37552 9.41355 7.10844 9.41319 6.83878C9.41211 6.29472 9.1955 5.77325 8.81079 5.38853C8.42607 5.00382 7.9046 4.78721 7.36054 4.78613C6.8162 4.78631 6.29421 5.00263 5.9093 5.38754C5.52439 5.77244 5.30807 6.29444 5.30789 6.83878C5.30807 7.38312 5.52439 7.90511 5.9093 8.29002C6.29421 8.67493 6.8162 8.89125 7.36054 8.89143ZM22.4019 21.8487V15.5991C22.4019 12.5284 21.7352 10.166 18.1523 10.166C16.4299 10.166 15.2737 11.1095 14.7985 12.0053H14.7506V10.4484H11.3544V21.848H14.8949V16.207C14.8949 14.7191 15.1773 13.2798 17.0214 13.2798C18.8347 13.2798 18.8614 14.981 18.8614 16.3027V21.848H22.4019V21.8487Z" />
    </svg>
  );
}

function SocialMark({ platform }: { platform: string }) {
  if (platform === "facebook") return <FacebookMark />;
  if (platform === "instagram") return <InstagramMark />;
  if (platform === "linkedin") return <LinkedinMark />;
  return null;
}

export async function BlogAuthorScreen({
  locale,
  author,
}: {
  locale: AppLocale;
  author: BlogAuthorProfile;
}) {
  const t = await getTranslations({ locale, namespace: "Blog" });
  return (
    <div className="w-full flex-1 bg-background-primary font-sans text-text-primary">
      <LayoutWrapper className="py-8 sm:py-10">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(260px,320px)_minmax(0,1fr)] lg:gap-10">
          <aside className="rounded-(--radius-24) bg-background-secondary px-6 py-8 sm:px-8">
            <span className="relative block size-[88px] overflow-hidden rounded-full bg-background-primary">
              {author.image ? (
                <Image
                  src={author.image}
                  alt={author.name}
                  fill
                  sizes="88px"
                  className="object-cover"
                />
              ) : (
                <span className="flex size-full items-center justify-center text-[32px] font-semibold text-text-secondary">
                  {author.name.slice(0, 1)}
                </span>
              )}
            </span>
            <h1 className="mt-5 text-[28px] leading-[1.16] font-semibold tracking-[-0.02em] text-text-primary sm:text-[32px]">
              {author.name}
            </h1>
            <p className="mt-3 inline-flex rounded-full border border-border-subtle bg-background-primary px-3 py-1 text-caption font-medium text-text-secondary">
              {t("page.authorRole")}
            </p>
            {author.role ? (
              <p className="mt-3 text-body-small font-medium text-primary">
                {author.role}
              </p>
            ) : null}
            {author.bio ? (
              <p className="mt-3 text-body-small leading-normal text-text-secondary">
                {author.bio}
              </p>
            ) : null}
            <p className="mt-5 text-body font-semibold text-text-primary">
              {t("author.articles", { count: author.posts.length })}
            </p>
            {author.socials.length > 0 ? (
              <ul
                aria-label={t("author.socials")}
                className="mt-4 flex flex-wrap items-center gap-3"
              >
                {author.socials.map((social) => (
                  <li key={social.platform}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t(`author.${social.platform}`)}
                      className="inline-flex text-text-primary transition-colors hover:text-primary"
                    >
                      <SocialMark platform={social.platform} />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </aside>

          <section>
            <h2 className="sr-only">
              {t("author.postsTitle", { name: author.name })}
            </h2>
            <BlogAuthorPosts
              posts={author.posts}
              emptyLabel={t("author.empty")}
              seeMoreLabel={t("author.seeMore")}
              byAuthorLabel={String(t.raw("page.byAuthor"))}
            />
          </section>
        </div>
      </LayoutWrapper>
    </div>
  );
}
