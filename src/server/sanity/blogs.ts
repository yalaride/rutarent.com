import "server-only";

import { defineQuery } from "next-sanity";
import { z } from "zod";

import type {
  SanityAuthorProfile,
  SanityBlog,
  SanityBlogSummary,
} from "@/domain/sanity/blog";
import { sanityClient } from "@/sanity/lib/client";

const image = z.unknown().nullish().transform((value) => value ?? null);

const categorySchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  image,
});

const blogSummarySchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  excerpt: z.string().nullable(),
  publishedAt: z.string().min(1),
  featured: z.boolean().nullish().transform((value) => value === true),
  coverImage: image,
  country: z.object({
    code: z.string().nullable(),
    title: z.string().min(1),
  }),
  category: categorySchema,
  author: z.object({
    name: z.string().min(1),
    slug: z.string().min(1),
    image: z.unknown(),
  }),
});

const blogFaqSchema = z.object({
  question: z.string().nullable(),
  answer: z.string().nullable(),
});

const blogSchema = blogSummarySchema.extend({
  body: z.unknown(),
  faqIntro: z
    .string()
    .nullable()
    .optional()
    .transform((value) => value?.trim() || null),
  faqs: z
    .array(blogFaqSchema)
    .nullish()
    .transform((value) =>
      (value ?? []).flatMap((item) => {
        const question = item.question?.trim() ?? "";
        const answer = item.answer?.trim() ?? "";
        return question && answer ? [{ question, answer }] : [];
      }),
    ),
});

const authorProfileSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  role: z.string().nullable().optional().transform((value) => value ?? null),
  bio: z.string().nullable(),
  image: z.unknown(),
  socialLinks: z
    .array(z.object({ platform: z.string().nullable(), url: z.string().nullable() }))
    .nullish()
    .transform((value) =>
      (value ?? []).flatMap((link) =>
        link.platform && link.url ? [{ platform: link.platform, url: link.url }] : [],
      ),
    ),
  posts: z.array(blogSummarySchema).nullish().transform((value) => value ?? []),
});

const fetchOptions = { cache: "no-store" as const };

const blogProjection = `{
  "slug": slug.current,
  title,
  excerpt,
  publishedAt,
  featured,
  coverImage,
  "country": country->{ code, title },
  "category": category->{ title, "slug": slug.current, image },
  "author": author->{ name, "slug": slug.current, image }
}`;

const blogsQuery = defineQuery(
  `*[_type == "blog" && defined(slug.current) && defined(publishedAt)] | order(publishedAt desc) ${blogProjection}`,
);

const blogsByCountryQuery = defineQuery(
  `*[_type == "blog" && defined(slug.current) && defined(publishedAt) && lower(country->code) == $countryCode] | order(publishedAt desc) ${blogProjection}`,
);

const authorBySlugQuery = defineQuery(
  `*[_type == "author" && slug.current == $slug][0] {
    name,
    "slug": slug.current,
    role,
    bio,
    image,
    socialLinks[]{ platform, url },
    "posts": *[_type == "blog" && defined(slug.current) && defined(publishedAt) && author._ref == ^._id && lower(country->code) == $countryCode] | order(publishedAt desc) ${blogProjection}
  }`,
);

const authorSlugsQuery = defineQuery(
  `*[_type == "author" && defined(slug.current)]{ "slug": slug.current }`,
);

const categoryBySlugQuery = defineQuery(
  `*[_type == "category" && lower(slug.current) == $slug && lower(country->code) == $countryCode][0] {
    title,
    "slug": slug.current,
    image
  }`,
);

const categorySlugsQuery = defineQuery(
  `array::unique(*[_type == "category" && defined(slug.current)].slug.current)`,
);

const blogBySlugQuery = defineQuery(
  `*[_type == "blog" && slug.current == $slug][0] {
    "slug": slug.current,
    title,
    excerpt,
    publishedAt,
    featured,
    coverImage,
    body,
    faqIntro,
    faqs[]{ question, answer },
    "country": country->{ code, title },
    "category": category->{ title, "slug": slug.current, image },
    "author": author->{ name, "slug": slug.current, image }
  }`,
);

async function fetchSanity<T>(
  query: string,
  params: Record<string, string>,
  parse: (rows: unknown) => T,
  empty: T,
): Promise<T> {
  if (!sanityClient) return empty;
  return parse(await sanityClient.fetch(query, params, fetchOptions));
}

export function listSanityBlogs(): Promise<SanityBlogSummary[]> {
  return fetchSanity(blogsQuery, {}, (rows) => z.array(blogSummarySchema).parse(rows ?? []), []);
}

export function listSanityBlogsByCountry(countryCode: string): Promise<SanityBlogSummary[]> {
  return fetchSanity(
    blogsByCountryQuery,
    { countryCode: countryCode.toLowerCase() },
    (rows) => z.array(blogSummarySchema).parse(rows ?? []),
    [],
  );
}

export async function getSanityAuthor(
  slug: string,
  countryCode: string,
): Promise<SanityAuthorProfile | null> {
  if (!sanityClient) return null;
  const row = await sanityClient.fetch(
    authorBySlugQuery,
    { slug, countryCode: countryCode.toLowerCase() },
    fetchOptions,
  );
  return row ? authorProfileSchema.parse(row) : null;
}

export function listSanityAuthorSlugs(): Promise<string[]> {
  return fetchSanity(
    authorSlugsQuery,
    {},
    (rows) => z.array(z.object({ slug: z.string().min(1) })).parse(rows ?? []).map((row) => row.slug),
    [],
  );
}

export async function getSanityCategory(slug: string, countryCode: string) {
  if (!sanityClient) return null;
  const row = await sanityClient.fetch(
    categoryBySlugQuery,
    { slug, countryCode: countryCode.toLowerCase() },
    fetchOptions,
  );
  return row ? categorySchema.parse(row) : null;
}

export function listSanityCategorySlugs(): Promise<string[]> {
  return fetchSanity(
    categorySlugsQuery,
    {},
    (rows) => z.array(z.string().min(1)).parse(rows ?? []),
    [],
  );
}

export async function getSanityBlog(slug: string): Promise<SanityBlog | null> {
  if (!sanityClient) return null;
  const row = await sanityClient.fetch(blogBySlugQuery, { slug }, fetchOptions);
  return row ? blogSchema.parse(row) : null;
}
