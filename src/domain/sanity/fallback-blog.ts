import type {
  BlogArticle,
  BlogAuthorProfile,
  BlogBodyBlock,
  BlogCard,
  BlogFaq,
} from "@/domain/sanity/blog";

const IMAGES = [
  "/landing-page/hero-aerial.jpg",
  "/car-image/image-2.jpg",
  "/popular-city/image-1.jpg",
  "/blog/blog1.jpg",
  "/blog/blog2.jpg",
  "/blog/blog3.jpg",
  "/popular-city/image-2.jpg",
  "/car-image/image-1.jpg",
  "/popular-city/image-3.jpg",
  "/car-image/image-3.jpg",
] as const;

type FallbackPost = Omit<
  BlogCard,
  "href" | "authorSlug" | "featured" | "categoryImage" | "countryCode"
> & {
  body: string[];
  featured?: boolean;
};

const FALLBACK_AUTHOR_SLUG = "anas-ansari";

const POSTS: FallbackPost[] = [
  {
    slug: "ultimate-dubai-car-rental-guide-2026",
    title: "The Ultimate Dubai Car Rental Guide for 2026",
    excerpt:
      "What to check before you book, how to handle tolls, and where to drive beyond the city.",
    image: IMAGES[0],
    categoryTitle: "Car Rental Tips",
    categorySlug: "car-rental-tips",
    authorName: "Anas Ansari",
    authorImage: null,
    countryTitle: "United Arab Emirates",
    publishedAt: "2026-12-01T09:00:00.000Z",
    featured: true,
    body: [
      "Renting a car in Dubai is easier when the booking, licence, and pickup desk are ready before you land.",
      "Confirm the deposit, fuel policy, and Salik tag before you leave the counter. Keep a copy of the rental agreement in the car.",
    ],
  },
  {
    slug: "rental-car-al-qudra-day-trip",
    title: "Choosing a Rental Car for an Al Qudra Day Trip",
    excerpt:
      "Plan your route, check the roads, and pick a car that can handle the drive beyond the city.",
    image: IMAGES[1],
    categoryTitle: "Travel Guides",
    categorySlug: "travel-guides",
    authorName: "Anas Ansari",
    authorImage: null,
    countryTitle: "United Arab Emirates",
    publishedAt: "2026-11-20T09:00:00.000Z",
    featured: true,
    body: [
      "A compact SUV is a comfortable choice for Al Qudra, especially if you plan to stop at the lakes or cycle tracks.",
      "Start early, carry water, and confirm that your rental agreement allows the route you have in mind.",
    ],
  },
  {
    slug: "dubai-tolls-parking-and-fuel",
    title: "Driving in Dubai: A Guide to Tolls, Parking and Fuel",
    excerpt:
      "Learn what to check about Salik charges, paid parking, and how fuel works on a rental.",
    image: IMAGES[2],
    categoryTitle: "Road Rules",
    categorySlug: "road-rules",
    authorName: "Anas Ansari",
    authorImage: null,
    countryTitle: "United Arab Emirates",
    publishedAt: "2026-11-12T09:00:00.000Z",
    featured: true,
    body: [
      "Most Dubai rentals include a Salik tag. Tolls are billed after the trip, so ask how the supplier charges them.",
      "Use marked parking zones, keep the rental agreement handy, and return the car with the agreed fuel level.",
    ],
  },
  {
    slug: "airport-car-rental-pickup-checklist",
    title: "What to Know Before Renting at the Airport",
    excerpt:
      "A short checklist for documents, desk hours, and inspecting the car before you leave.",
    image: IMAGES[3],
    categoryTitle: "Airport Rentals",
    categorySlug: "airport-rentals",
    authorName: "Anas Ansari",
    authorImage: null,
    countryTitle: "United Arab Emirates",
    publishedAt: "2026-11-04T09:00:00.000Z",
    body: [
      "Bring your licence, passport, and booking confirmation. International visitors should also check if an IDP is required.",
      "Walk around the car, photograph existing marks, and confirm the return time before you drive away.",
    ],
  },
  {
    slug: "leaving-the-rental-counter",
    title: "What to Check Before Leaving the Rental Counter",
    excerpt:
      "Fuel, mileage, insurance, and extra fees to confirm before the keys change hands.",
    image: IMAGES[4],
    categoryTitle: "Car Rental Tips",
    categorySlug: "car-rental-tips",
    authorName: "Anas Ansari",
    authorImage: null,
    countryTitle: "United Arab Emirates",
    publishedAt: "2026-10-28T09:00:00.000Z",
    body: [
      "Read the insurance excess, mileage limit, and extra driver rules before you sign.",
      "Ask how fines, tolls, and late returns are charged so there are no surprises after drop-off.",
    ],
  },
  {
    slug: "luggage-space-in-a-rental-car",
    title: "How Much Luggage Fits in Your Rental Car?",
    excerpt:
      "Match boot space to your bags so airport pickup stays simple for the whole group.",
    image: IMAGES[5],
    categoryTitle: "Car Rental Tips",
    categorySlug: "car-rental-tips",
    authorName: "Anas Ansari",
    authorImage: null,
    countryTitle: "United Arab Emirates",
    publishedAt: "2026-10-18T09:00:00.000Z",
    body: [
      "A compact car suits two cabin bags. Families usually need a sedan or SUV for larger suitcases.",
      "If you are unsure, choose the next size up rather than folding seats on a long drive.",
    ],
  },
  {
    slug: "budget-car-rental-tips",
    title: "Budget Travel Tips for Renting a Car",
    excerpt:
      "Save on daily rates, deposits, and extras without giving up a reliable car.",
    image: IMAGES[6],
    categoryTitle: "Budget Travel",
    categorySlug: "budget-travel",
    authorName: "Anas Ansari",
    authorImage: null,
    countryTitle: "United Arab Emirates",
    publishedAt: "2026-10-10T09:00:00.000Z",
    body: [
      "Compare the total price, not only the daily rate. Insurance, extra drivers, and airport fees change the real cost.",
      "Book early for peak dates and skip extras you will not use.",
    ],
  },
  {
    slug: "dubai-attractions-by-car",
    title: "Best Dubai Attractions to Reach by Car",
    excerpt:
      "A practical driving guide to beaches, old town streets, and viewpoints outside the metro.",
    image: IMAGES[7],
    categoryTitle: "Attractions",
    categorySlug: "attractions",
    authorName: "Anas Ansari",
    authorImage: null,
    countryTitle: "United Arab Emirates",
    publishedAt: "2026-10-02T09:00:00.000Z",
    body: [
      "A rental car makes it easier to reach Hatta, Al Qudra, and beach districts in one trip.",
      "Check parking at each stop and leave extra time for evening traffic.",
    ],
  },
  {
    slug: "first-time-renter-road-rules",
    title: "Road Rules Every First-Time Renter Should Know",
    excerpt:
      "Speed limits, phone use, and lane discipline that apply as soon as you collect the car.",
    image: IMAGES[8],
    categoryTitle: "Road Rules",
    categorySlug: "road-rules",
    authorName: "Anas Ansari",
    authorImage: null,
    countryTitle: "United Arab Emirates",
    publishedAt: "2026-09-22T09:00:00.000Z",
    body: [
      "Stay within posted limits, keep both hands free of a phone, and give way on roundabouts as signed.",
      "Fines are charged to the rental, so drive as if every camera is recording.",
    ],
  },
  {
    slug: "weekend-travel-guide-by-car",
    title: "A Weekend Travel Guide for Renting Beyond the City",
    excerpt:
      "Plan fuel, rest stops, and return timing for a short drive out of town.",
    image: IMAGES[9],
    categoryTitle: "Travel Guides",
    categorySlug: "travel-guides",
    authorName: "Anas Ansari",
    authorImage: null,
    countryTitle: "United Arab Emirates",
    publishedAt: "2026-09-14T09:00:00.000Z",
    body: [
      "Share the route, check the spare tyre, and keep the supplier number saved before you leave.",
      "Return with enough time for inspection so the deposit release is not delayed.",
    ],
  },
];

export function fallbackBlogCards(): BlogCard[] {
  return POSTS.map((card) => ({
    slug: card.slug,
    title: card.title,
    excerpt: card.excerpt,
    href: `/blog/${card.slug}`,
    image: card.image,
    categoryTitle: card.categoryTitle,
    categorySlug: card.categorySlug,
    categoryImage: null,
    authorName: card.authorName,
    authorSlug: FALLBACK_AUTHOR_SLUG,
    authorImage: card.authorImage,
    countryTitle: card.countryTitle,
    countryCode: null,
    publishedAt: card.publishedAt,
    featured: card.featured === true,
  }));
}

function fallbackBody(paragraphs: string[]): BlogBodyBlock[] {
  return paragraphs.map((text) => ({ type: "paragraph", text }));
}

const FALLBACK_FAQS: BlogFaq[] = [
  {
    id: "faq-1",
    question: "What documents should I bring to collect a rental car?",
    answer:
      "Ask the rental provider which documents they accept before pickup. Check whether you'll need a passport or national ID, a valid driving licence, an International Driving Permit, or a card in the main driver's name.",
  },
  {
    id: "faq-2",
    question: "What should I check before paying a deposit?",
    answer:
      "Confirm the deposit amount, which card they will hold, and when the hold is released after return. Ask what is excluded from cover so a cheap daily rate does not become an expensive excess.",
  },
  {
    id: "faq-3",
    question: "Can I take a rental car outside the pickup city?",
    answer:
      "Check the rental agreement for mileage limits, cross-border rules, and any extra fees before you leave. Some providers need notice, a different insurance add-on, or a written route.",
  },
  {
    id: "faq-4",
    question: "What should I photograph at pickup?",
    answer:
      "Photograph the car and any existing marks, the fuel level, the mileage, and the rental agreement. Keep those photos until the deposit is released.",
  },
];

export function fallbackBlogArticle(slug: string): BlogArticle | null {
  const post = POSTS.find((item) => item.slug === slug);
  if (!post) return null;
  return {
    ...post,
    href: `/blog/${post.slug}`,
    authorSlug: FALLBACK_AUTHOR_SLUG,
    categoryImage: null,
    countryCode: null,
    featured: post.featured === true,
    body: fallbackBody(post.body),
    faqIntro: "What to check before you collect your rental and head out.",
    faqs: FALLBACK_FAQS,
  };
}

export function fallbackBlogAuthor(slug: string): BlogAuthorProfile | null {
  if (slug !== FALLBACK_AUTHOR_SLUG) return null;
  const posts = fallbackBlogCards();
  return {
    slug: FALLBACK_AUTHOR_SLUG,
    name: "Anas Ansari",
    role: "Product Designer, RutaRent",
    bio: "Anas writes about car rentals, road trips and destinations worth exploring by car. His guides focus on the decisions travelers make before booking, at pickup and on the road.",
    image: null,
    socials: [
      { platform: "facebook", url: "https://www.facebook.com/anasansari" },
      { platform: "instagram", url: "https://www.instagram.com/anasansari" },
      { platform: "linkedin", url: "https://www.linkedin.com/in/anas-ansari" },
    ],
    posts,
  };
}

export function fallbackImageFor(index: number): string {
  return IMAGES[index % IMAGES.length] ?? IMAGES[0];
}
