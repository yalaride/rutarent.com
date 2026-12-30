"use client";

import { useState } from "react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import type { BlogCard } from "@/domain/sanity/blog";
import { BlogAuthorAvatar } from "@/features/blog/blog-post-card";
import { Link } from "@/i18n/navigation";

const PAGE_SIZE = 6;

type BlogAuthorPostsProps = {
  posts: BlogCard[];
  emptyLabel: string;
  seeMoreLabel: string;
  byAuthorLabel: string;
};

export function BlogAuthorPosts({
  posts,
  emptyLabel,
  seeMoreLabel,
  byAuthorLabel,
}: BlogAuthorPostsProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const visible = posts.slice(0, visibleCount);

  if (posts.length === 0) {
    return <p className="text-body text-text-secondary">{emptyLabel}</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-4">
        {visible.map((post) => (
          <li key={post.slug}>
            <article className="flex flex-col gap-4 rounded-(--radius-16) border border-border-subtle bg-background-primary p-3 sm:flex-row sm:items-stretch sm:gap-5 sm:p-4">
              <Link
                href={post.href}
                className="relative block aspect-16/10 w-full shrink-0 overflow-hidden rounded-(--radius-12) sm:aspect-auto sm:h-[148px] sm:w-[220px] lg:w-[248px]"
              >
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="(max-width: 639px) 100vw, 248px"
                  className="object-cover"
                />
                <span className="absolute start-3 top-3 rounded-full bg-background-primary/95 px-3 py-1 text-caption font-medium text-text-primary">
                  {post.categoryTitle}
                </span>
              </Link>
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 py-1">
                <h2 className="text-[18px] leading-snug font-semibold tracking-[-0.02em] text-text-primary sm:text-[20px]">
                  <Link href={post.href}>{post.title}</Link>
                </h2>
                <p className="line-clamp-2 text-body-small leading-normal text-text-secondary">
                  {post.excerpt}
                </p>
                <Link
                  href={`/blog/author/${post.authorSlug}`}
                  className="mt-1 flex min-w-0 items-center gap-2 text-text-secondary hover:text-text-primary"
                >
                  <BlogAuthorAvatar name={post.authorName} image={post.authorImage} />
                  <span className="truncate text-body-small">
                    {byAuthorLabel.replace("{name}", post.authorName)}
                  </span>
                </Link>
              </div>
            </article>
          </li>
        ))}
      </ul>
      {visibleCount < posts.length ? (
        <div className="flex justify-center pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setVisibleCount(posts.length)}
          >
            {seeMoreLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
