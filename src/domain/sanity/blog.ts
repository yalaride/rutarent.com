export type SanityBlogCountry = {
  code: string | null;
  title: string;
};

export type SanityBlogCategory = {
  title: string;
  slug: string;
  image: unknown;
};

export type SanityBlogAuthor = {
  name: string;
  slug: string;
  image: unknown;
};

export type SanityAuthorSocial = {
  platform: string;
  url: string;
};

export type SanityAuthorProfile = {
  name: string;
  slug: string;
  role: string | null;
  bio: string | null;
  image: unknown;
  socialLinks: SanityAuthorSocial[];
  posts: SanityBlogSummary[];
};

export type SanityBlogSummary = {
  slug: string;
  title: string;
  excerpt: string | null;
  publishedAt: string;
  featured: boolean;
  coverImage: unknown;
  country: SanityBlogCountry;
  category: SanityBlogCategory;
  author: SanityBlogAuthor;
};

export type SanityBlogFaq = {
  question: string;
  answer: string;
};

export type SanityBlog = SanityBlogSummary & {
  body: unknown;
  faqIntro: string | null;
  faqs: SanityBlogFaq[];
};

export type BlogCard = {
  slug: string;
  title: string;
  excerpt: string;
  href: string;
  image: string;
  categoryTitle: string;
  categorySlug: string;
  categoryImage: string | null;
  authorName: string;
  authorSlug: string;
  authorImage: string | null;
  countryTitle: string;
  countryCode: string | null;
  publishedAt: string;
  featured: boolean;
};

export type BlogAuthorSocial = {
  platform: string;
  url: string;
};

export type BlogAuthorProfile = {
  slug: string;
  name: string;
  role: string;
  bio: string;
  image: string | null;
  socials: BlogAuthorSocial[];
  posts: BlogCard[];
};

export type BlogCategoryCard = {
  slug: string;
  title: string;
  image: string | null;
  href: string;
};

export type BlogBodyBlock =
  | { type: "heading"; id: string; level: 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; style: "bullet" | "number"; items: string[] }
  | { type: "image"; src: string; alt: string };

export type BlogHeading = {
  id: string;
  text: string;
};

export type BlogFaq = {
  id: string;
  question: string;
  answer: string;
};

export type BlogArticle = BlogCard & {
  body: BlogBodyBlock[];
  faqIntro: string | null;
  faqs: BlogFaq[];
};
