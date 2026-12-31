import { stagingBlogFaqIntro, stagingBlogFaqs } from "@/sanity/seed/staging-faqs";
import { ukLongformSeedDocuments } from "@/sanity/seed/uk-longform";

type SeedDocument = {
  _id: string;
  _type: string;
  [key: string]: unknown;
};

const SEED_ID = "seed-blog-staging";

const countries = [
  { code: "ae", title: "United Arab Emirates", slug: "united-arab-emirates" },
  { code: "sa", title: "Saudi Arabia", slug: "saudi-arabia" },
  { code: "ma", title: "Morocco", slug: "morocco" },
  { code: "es", title: "Spain", slug: "spain" },
  { code: "fr", title: "France", slug: "france" },
  { code: "pt", title: "Portugal", slug: "portugal" },
  { code: "gb", title: "United Kingdom", slug: "united-kingdom" },
  { code: "us", title: "United States", slug: "united-states" },
] as const;

const authors = [
  {
    id: "author-layla-hassan",
    name: "Layla Hassan",
    slug: "layla-hassan",
    role: "City guide writer, RutaRent",
    bio: "Writes city driving guides for Gulf rental trips.",
    socialLinks: [
      {
        _key: "linkedin",
        platform: "linkedin",
        url: "https://www.linkedin.com/in/layla-hassan",
      },
      {
        _key: "instagram",
        platform: "instagram",
        url: "https://www.instagram.com/laylahassan",
      },
    ],
  },
  {
    id: "author-james-carter",
    name: "James Carter",
    slug: "james-carter",
    role: "Road rules writer, RutaRent",
    bio: "Covers UK and US road rules for first-time renters.",
    socialLinks: [
      {
        _key: "linkedin",
        platform: "linkedin",
        url: "https://www.linkedin.com/in/james-carter",
      },
      {
        _key: "x",
        platform: "x",
        url: "https://x.com/jamescarter",
      },
      {
        _key: "website",
        platform: "website",
        url: "https://voyrent.com",
      },
    ],
  },
  {
    id: "author-sofia-almeida",
    name: "Sofia Almeida",
    slug: "sofia-almeida",
    role: "Travel writer, RutaRent",
    bio: "Shares practical rental advice for Spain, France, and Portugal.",
    socialLinks: [
      {
        _key: "instagram",
        platform: "instagram",
        url: "https://www.instagram.com/sofiaalmeida",
      },
      {
        _key: "facebook",
        platform: "facebook",
        url: "https://www.facebook.com/sofiaalmeida",
      },
    ],
  },
] as const;

export const stagingAuthorSocialPatchId = "seed-blog-author-socials";
export const stagingAuthorRolePatchId = "seed-blog-author-roles";

export function stagingAuthorSocialPatches() {
  return authors.map((author) => ({
    id: author.id,
    socialLinks: author.socialLinks,
  }));
}

export function stagingAuthorRolePatches() {
  return authors.map((author) => ({
    id: author.id,
    role: author.role,
  }));
}

const categoryTitles = [
  {
    slug: "travel-tips",
    title: "Travel tips",
    description: "Planning, pickup, and local driving advice.",
  },
  {
    slug: "car-guides",
    title: "Car guides",
    description: "Which rental car fits the trip.",
  },
] as const;

function slug(current: string) {
  return { _type: "slug" as const, current };
}

function ref(id: string) {
  return { _type: "reference" as const, _ref: id };
}

function paragraph(key: string, text: string) {
  return {
    _type: "block" as const,
    _key: key,
    style: "normal" as const,
    markDefs: [],
    children: [
      {
        _type: "span" as const,
        _key: `${key}-span`,
        text,
        marks: [],
      },
    ],
  };
}

function authorFor(code: string) {
  if (code === "ae" || code === "sa" || code === "ma") return authors[0].id;
  if (code === "gb" || code === "us") return authors[1].id;
  return authors[2].id;
}

export const stagingBlogSeedId = SEED_ID;

export function stagingBlogSeedDocuments(): SeedDocument[] {
  const documents: SeedDocument[] = [
    {
      _id: SEED_ID,
      _type: "seed",
      title: "Staging blog mock data",
    },
  ];

  for (const country of countries) {
    documents.push({
      _id: `country-${country.code}`,
      _type: "country",
      title: country.title,
      code: country.code,
      slug: slug(country.slug),
    });
  }

  for (const author of authors) {
    documents.push({
      _id: author.id,
      _type: "author",
      name: author.name,
      slug: slug(author.slug),
      role: author.role,
      bio: author.bio,
      socialLinks: author.socialLinks,
    });
  }

  countries.forEach((country, countryIndex) => {
    for (const category of categoryTitles) {
      documents.push({
        _id: `category-${country.code}-${category.slug}`,
        _type: "category",
        title: category.title,
        slug: slug(category.slug),
        description: `${category.description} ${country.title}.`,
        country: ref(`country-${country.code}`),
      });
    }

    const day = String(10 + countryIndex).padStart(2, "0");
    documents.push({
      _id: `blog-${country.code}-airport-pickup`,
      _type: "blog",
      title: `Airport pickup tips in ${country.title}`,
      slug: slug(`${country.slug}-airport-pickup-tips`),
      excerpt: `What to check before you collect a rental car in ${country.title}.`,
      publishedAt: `2026-03-${day}T09:00:00.000Z`,
      featured: false,
      country: ref("country-gb"),
      category: ref("category-gb-travel-tips"),
      author: ref(authorFor(country.code)),
      faqIntro: stagingBlogFaqIntro,
      faqs: stagingBlogFaqs(),
      body: [
        paragraph(
          "intro",
          `Collecting a car at the airport in ${country.title} is easier when the booking, licence, and pickup desk are ready before you land.`,
        ),
        paragraph(
          "details",
          "Mock staging copy: confirm the pickup terminal, fuel policy, and deposit before you leave the desk.",
        ),
      ],
    });
    documents.push({
      _id: `blog-${country.code}-city-car`,
      _type: "blog",
      title: `Best city cars to rent in ${country.title}`,
      slug: slug(`${country.slug}-best-city-cars`),
      excerpt: `A short mock guide to choosing a rental car for city driving in ${country.title}.`,
      publishedAt: `2026-04-${day}T09:00:00.000Z`,
      featured: false,
      country: ref("country-gb"),
      category: ref("category-gb-car-guides"),
      author: ref(authorFor(country.code)),
      faqIntro: stagingBlogFaqIntro,
      faqs: stagingBlogFaqs(),
      body: [
        paragraph(
          "intro",
          `City trips in ${country.title} usually need a compact car, simple parking, and clear insurance.`,
        ),
        paragraph(
          "details",
          "Mock staging copy: compare daily price, mileage, and pickup location before you book.",
        ),
      ],
    });
  });

  documents.push(...ukLongformSeedDocuments());

  return documents;
}
