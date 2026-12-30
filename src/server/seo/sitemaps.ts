import "server-only";

import { DEFAULT_LOCALE, LOCALES, type AppLocale } from "@/domain/geo/locales";
import { indexableStaticPaths, parseRentPath, type RentView } from "@/domain/routing/rent-paths";
import {
  listAllBlogCards,
  listAllBlogCategorySlugs,
  listBlogAuthorSlugs,
} from "@/server/sanity/present-blog";
import { absoluteUrl, siteOrigin } from "@/server/seo/origins";

export const SITEMAP_IDS = [
  "rent-locations",
  "rent-brands",
  "rent-landings",
  "blog",
] as const;

type SitemapId = (typeof SITEMAP_IDS)[number];

type Entry = {
  path: string;
  priority: number;
  lastmod?: string;
  changefreq?: "daily" | "weekly";
};

function isSitemapId(id: string): id is SitemapId {
  return (SITEMAP_IDS as readonly string[]).includes(id);
}

function includes(id: SitemapId, view: RentView): boolean {
  if (id === "rent-locations") return view.kind === "country" || view.kind === "city";
  if (id === "rent-brands") return view.kind === "make";
  return view.kind === "landing";
}

function priorityFor(view: RentView): number {
  if (view.kind === "city") return 1;
  if (view.kind === "country") return 0.9;
  return 0.7;
}

function localizedPath(locale: AppLocale, path: string): string {
  return locale === DEFAULT_LOCALE ? path : `/${locale}${path}`;
}

function xmlEscape(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function dayStamp(value: string | undefined, fallback: string): string {
  const day = value?.slice(0, 10);
  return day && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : fallback;
}

function urlXml(entry: Entry, locale: AppLocale, fallbackLastmod: string): string {
  const loc = xmlEscape(absoluteUrl(localizedPath(locale, entry.path)));
  const lastmod = entry.lastmod ?? fallbackLastmod;
  const changefreq = entry.changefreq ?? "daily";
  return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`;
}

async function blogEntries(fallbackLastmod: string): Promise<Entry[]> {
  const [posts, categorySlugs, authorSlugs] = await Promise.all([
    listAllBlogCards(),
    listAllBlogCategorySlugs(),
    listBlogAuthorSlugs(),
  ]);

  return [
    { path: "/blog", priority: 0.8, changefreq: "weekly", lastmod: fallbackLastmod },
    ...categorySlugs.map((slug) => ({
      path: `/blog/category/${encodeURIComponent(slug)}`,
      priority: 0.7,
      changefreq: "weekly" as const,
      lastmod: fallbackLastmod,
    })),
    ...posts.map((post) => ({
      path: `/blog/${encodeURIComponent(post.slug)}`,
      priority: 0.6,
      changefreq: "weekly" as const,
      lastmod: dayStamp(post.publishedAt, fallbackLastmod),
    })),
    ...authorSlugs.map((slug) => ({
      path: `/blog/author/${encodeURIComponent(slug)}`,
      priority: 0.5,
      changefreq: "weekly" as const,
      lastmod: fallbackLastmod,
    })),
  ];
}

export function sitemapIndexXml(): string {
  const origin = siteOrigin();
  const lastmod = new Date().toISOString().slice(0, 10);
  const items = SITEMAP_IDS.map(
    (id) => `  <sitemap>\n    <loc>${origin}/sitemap/${id}.xml</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>`,
  ).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`;
}

export async function sitemapUrlsetXml(id: string): Promise<string | undefined> {
  if (!isSitemapId(id)) return undefined;

  const lastmod = new Date().toISOString().slice(0, 10);
  const pages: Entry[] = [];

  if (id === "blog") {
    pages.push(...(await blogEntries(lastmod)));
  } else {
    if (id === "rent-locations") {
      pages.push({ path: "/", priority: 1 });
    }

    for (const slug of indexableStaticPaths()) {
      const view = parseRentPath(slug);
      if (!view || !includes(id, view)) continue;
      pages.push({ path: `/${slug.join("/")}`, priority: priorityFor(view) });
    }
  }

  const urls = LOCALES.flatMap((locale) =>
    pages.map((page) => urlXml(page, locale, lastmod)),
  ).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
