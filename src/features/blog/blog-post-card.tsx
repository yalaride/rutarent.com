import Image from "next/image";

import { ArrowRightIcon } from "@/components/icons";
import type { BlogCard } from "@/domain/sanity/blog";
import { Link } from "@/i18n/navigation";

export function BlogAuthorAvatar({
  name,
  image,
  size = "sm",
  className = "bg-background-secondary",
}: {
  name: string;
  image: string | null;
  size?: "sm" | "md";
  className?: string;
}) {
  const box = size === "md" ? "size-8" : "size-7";
  return (
    <span className={`relative ${box} shrink-0 overflow-hidden rounded-full ${className}`}>
      {image ? (
        <Image
          src={image}
          alt=""
          fill
          sizes={size === "md" ? "32px" : "28px"}
          className="object-cover"
        />
      ) : (
        <span className="flex size-full items-center justify-center text-caption font-medium text-text-secondary">
          {name.slice(0, 1)}
        </span>
      )}
    </span>
  );
}

export function BlogPostCard({
  post,
  byAuthor,
  readMore,
  heading: Heading = "h3",
  priority = false,
  avatarClassName,
}: {
  post: BlogCard;
  byAuthor: string;
  readMore?: string;
  heading?: "h2" | "h3";
  priority?: boolean;
  avatarClassName?: string;
}) {
  return (
    <article className="flex h-full flex-col gap-3">
      <Link
        href={post.href}
        className="relative block aspect-16/10 overflow-hidden rounded-(--radius-16)"
      >
        <Image
          src={post.image}
          alt={post.title}
          fill
          priority={priority}
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
          className="object-cover"
        />
        <span className="absolute start-3 top-3 rounded-full bg-background-primary/95 px-3 py-1 text-caption font-medium text-text-primary">
          {post.categoryTitle}
        </span>
      </Link>
      <Heading className="text-[20px] leading-snug font-semibold tracking-[-0.02em] text-text-primary">
        <Link href={post.href}>{post.title}</Link>
      </Heading>
      <p className="line-clamp-2 text-body-small text-text-secondary">{post.excerpt}</p>
      <div className="mt-auto flex items-center justify-between gap-3 pt-1">
        <Link
          href={`/blog/author/${post.authorSlug}`}
          className="flex min-w-0 items-center gap-2 hover:text-text-primary"
        >
          <BlogAuthorAvatar
            name={post.authorName}
            image={post.authorImage}
            className={avatarClassName}
          />
          <span className="truncate text-body-small text-text-secondary">{byAuthor}</span>
        </Link>
        {readMore ? (
          <Link href={post.href} className="shrink-0 text-body-small font-medium text-primary">
            <span className="inline-flex items-center gap-1">
              {readMore}
              <ArrowRightIcon className="size-4 rtl:rotate-180" />
            </span>
          </Link>
        ) : null}
      </div>
    </article>
  );
}
