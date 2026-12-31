import "server-only";

import { unstable_rethrow } from "next/navigation";

import {
  fallbackBlogArticle,
  fallbackBlogAuthor,
  fallbackBlogCards,
  fallbackImageFor,
} from "@/domain/sanity/fallback-blog";
import type {
  BlogArticle,
  BlogAuthorProfile,
  BlogAuthorSocial,
  BlogBodyBlock,
  BlogCard,
  BlogCategoryCard,
  SanityAuthorProfile,
  SanityBlogSummary,
} from "@/domain/sanity/blog";
import { site } from "@/lib/config/site";
import { sanityDataset, sanityProjectId } from "@/sanity/env";
import { sanityClient } from "@/sanity/lib/client";
import {
  getSanityAuthor,
  getSanityBlog,
  getSanityCategory,
  listSanityAuthorSlugs,
  listSanityBlogs,
  listSanityBlogsByCountry,
  listSanityCategorySlugs,
} from "@/server/sanity/blogs";
import { getPreferredMarket } from "@/server/preferences/market";

const SOCIAL_PLATFORMS = ["facebook", "instagram", "linkedin"] as const;
const IMAGE_REF = /^image-([a-zA-Z0-9]+)-(\d+)x(\d+)-(\w+)$/;

function sanityImageUrl(image: unknown, width: number): string | null {
  if (!image || typeof image !== "object") return null;
  const asset = (image as { asset?: { _ref?: string; url?: string } }).asset;
  if (asset?.url) return asset.url;
  const match = asset?._ref ? IMAGE_REF.exec(asset._ref) : null;
  if (!match || !sanityProjectId) return null;
  const [, id, w, h, ext] = match;
  const url = new URL(
    `https://cdn.sanity.io/images/${sanityProjectId}/${sanityDataset}/${id}-${w}x${h}.${ext}`,
  );
  url.searchParams.set("w", String(width));
  url.searchParams.set("auto", "format");
  return url.toString();
}

async function fromSanity<T>(load: () => Promise<T>, fallback: T, message: string) {
  try {
    return await load();
  } catch (error) {
    unstable_rethrow(error);
    console.error(message, error);
    return fallback;
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function blockText(block: Record<string, unknown>): string {
  const children = block.children;
  if (!Array.isArray(children)) return "";
  return children
    .map((child) => {
      const span = asRecord(child);
      return span && "text" in span ? String(span.text ?? "") : "";
    })
    .join("")
    .trim();
}

function headingId(text: string, used: Set<string>): string {
  const base =
    text
      .toLowerCase()
      .trim()
      .replace(/[^\p{L}\p{N}\s-]+/gu, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "section";
  let id = base;
  let n = 2;
  while (used.has(id)) id = `${base}-${n++}`;
  used.add(id);
  return id;
}

function portableText(body: unknown, fallbackAlt: string): BlogBodyBlock[] {
  if (!Array.isArray(body)) return [];
  const blocks: BlogBodyBlock[] = [];
  const usedIds = new Set<string>();

  for (const item of body) {
    const block = asRecord(item);
    if (!block) continue;

    if (block._type === "image") {
      const src = sanityImageUrl(block, 1400);
      if (!src) continue;
      const alt =
        typeof block.alt === "string" && block.alt.trim() ? block.alt.trim() : fallbackAlt;
      blocks.push({ type: "image", src, alt });
      continue;
    }

    if (block._type && block._type !== "block") continue;
    const text = blockText(block);
    if (!text) continue;

    if (block.listItem === "bullet" || block.listItem === "number") {
      const style = block.listItem === "number" ? "number" : "bullet";
      const previous = blocks.at(-1);
      if (previous?.type === "list" && previous.style === style) previous.items.push(text);
      else blocks.push({ type: "list", style, items: [text] });
      continue;
    }

    const style = typeof block.style === "string" ? block.style : "normal";
    if (style.startsWith("h")) {
      blocks.push({
        type: "heading",
        id: headingId(text, usedIds),
        level: style === "h1" || style === "h2" ? 2 : 3,
        text,
      });
      continue;
    }

    blocks.push({ type: "paragraph", text });
  }

  return blocks;
}

function toCard(post: SanityBlogSummary, index: number): BlogCard {
  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt?.trim() || post.title,
    href: `/blog/${post.slug}`,
    image: sanityImageUrl(post.coverImage, 1200) ?? fallbackImageFor(index),
    categoryTitle: post.category.title,
    categorySlug: post.category.slug,
    categoryImage: sanityImageUrl(post.category.image, 160),
    authorName: post.author.name,
    authorSlug: post.author.slug,
    authorImage: sanityImageUrl(post.author.image, 96),
    countryTitle: post.country.title,
    countryCode: post.country.code?.toLowerCase() ?? null,
    publishedAt: post.publishedAt,
    featured: post.featured,
  };
}

async function blogCountryCode(): Promise<string> {
  const market = await getPreferredMarket();
  return (market?.country ?? site.defaultCountry).toLowerCase();
}

function categoryHref(slug: string) {
  return `/blog/category/${encodeURIComponent(slug)}`;
}

export async function listAllBlogCards(): Promise<BlogCard[]> {
  return fromSanity(async () => {
    const posts = await listSanityBlogs();
    return posts.length > 0 ? posts.map(toCard) : fallbackBlogCards();
  }, fallbackBlogCards(), "Could not load Sanity blog posts.");
}

export async function listBlogCards(): Promise<BlogCard[]> {
  if (!sanityClient) return fallbackBlogCards();
  return fromSanity(
    async () => (await listSanityBlogsByCountry(await blogCountryCode())).map(toCard),
    fallbackBlogCards(),
    "Could not load Sanity blog posts.",
  );
}

function httpUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function toSocials(links: SanityAuthorProfile["socialLinks"]): BlogAuthorSocial[] {
  return SOCIAL_PLATFORMS.flatMap((platform) => {
    const match = links.find((link) => link.platform === platform);
    const url = match ? httpUrl(match.url) : null;
    return url ? [{ platform, url }] : [];
  });
}

function toAuthor(author: SanityAuthorProfile): BlogAuthorProfile {
  return {
    slug: author.slug,
    name: author.name,
    role: author.role?.trim() ?? "",
    bio: author.bio?.trim() ?? "",
    image: sanityImageUrl(author.image, 320),
    socials: toSocials(author.socialLinks),
    posts: author.posts.map(toCard),
  };
}

export async function getBlogAuthor(slug: string): Promise<BlogAuthorProfile | null> {
  return fromSanity(async () => {
    const author = await getSanityAuthor(slug, await blogCountryCode());
    if (author) return toAuthor(author);
    const slugs = await listSanityAuthorSlugs();
    return slugs.length > 0 ? null : fallbackBlogAuthor(slug);
  }, fallbackBlogAuthor(slug), "Could not load Sanity blog author.");
}

export async function listBlogAuthorSlugs(): Promise<string[]> {
  return fromSanity(async () => {
    const slugs = await listSanityAuthorSlugs();
    return slugs.length > 0 ? slugs : ["anas-ansari"];
  }, ["anas-ansari"], "Could not list Sanity blog authors.");
}

export async function getBlogArticle(slug: string): Promise<BlogArticle | null> {
  return fromSanity(async () => {
    const post = await getSanityBlog(slug);
    if (post) {
      if (post.country.code?.toLowerCase() !== (await blogCountryCode())) return null;
      return {
      ...toCard(post, 0),
      body: portableText(post.body, post.title),
      faqIntro: post.faqIntro,
      faqs: post.faqs.map((faq, index) => ({
        id: `faq-${index + 1}`,
        question: faq.question,
        answer: faq.answer,
      })),
    };
    }
    return sanityClient ? null : fallbackBlogArticle(slug);
  }, fallbackBlogArticle(slug), "Could not load Sanity blog post.");
}

export function blogCategories(posts: BlogCard[]): BlogCategoryCard[] {
  const seen = new Map<string, BlogCategoryCard>();
  for (const post of posts) {
    if (seen.has(post.categorySlug)) continue;
    seen.set(post.categorySlug, {
      slug: post.categorySlug,
      title: post.categoryTitle,
      image: post.categoryImage,
      href: categoryHref(post.categorySlug),
    });
  }
  return [...seen.values()];
}

export async function getBlogCategory(slug: string): Promise<{
  category: BlogCategoryCard;
  posts: BlogCard[];
} | null> {
  const key = slug.trim();
  if (!key) return null;

  const posts = await listBlogCards();
  const matchingPosts = posts.filter(
    (post) => post.categorySlug.toLowerCase() === key.toLowerCase(),
  );

  const fallback = () => {
    const category = blogCategories(posts).find(
      (item) => item.slug.toLowerCase() === key.toLowerCase(),
    );
    return category ? { category, posts: matchingPosts } : null;
  };

  return fromSanity(async () => {
    const document = await getSanityCategory(key.toLowerCase(), await blogCountryCode());
    if (document) {
      return {
        category: {
          slug: document.slug,
          title: document.title,
          image: sanityImageUrl(document.image, 160),
          href: categoryHref(document.slug),
        },
        posts: matchingPosts,
      };
    }
    return sanityClient ? null : fallback();
  }, fallback(), "Could not load Sanity blog category.");
}

export async function listAllBlogCategorySlugs(): Promise<string[]> {
  return fromSanity(async () => {
    const slugs = await listSanityCategorySlugs();
    if (slugs.length > 0) return slugs;
    return blogCategories(await listAllBlogCards()).map((category) => category.slug);
  }, blogCategories(fallbackBlogCards()).map((category) => category.slug), "Could not list Sanity blog categories.");
}

export function filterBlogCards(posts: BlogCard[], query?: string): BlogCard[] {
  const q = query?.trim().toLowerCase();
  if (!q) return posts;
  return posts.filter((post) =>
    [post.title, post.excerpt, post.categoryTitle, post.countryTitle, post.authorName]
      .join(" ")
      .toLowerCase()
      .includes(q),
  );
}
