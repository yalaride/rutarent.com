export const stagingCategoryImagePatchId = "seed-blog-category-images";

export const CATEGORY_SEED_IMAGES = [
  {
    slug: "budget-travel",
    path: "/popular-city/image-4.jpg",
    filename: "category-budget-travel.jpg",
  },
  {
    slug: "scenic-drives",
    path: "/car-image/image-2.jpg",
    filename: "category-scenic-drives.jpg",
  },
  {
    slug: "family-trips",
    path: "/popular-city/image-1.jpg",
    filename: "category-family-trips.jpg",
  },
  {
    slug: "insurance",
    path: "/car-image/image-3.jpg",
    filename: "category-insurance.jpg",
  },
  {
    slug: "airport-rentals",
    path: "/popular-city/image-3.jpg",
    filename: "category-airport-rentals.jpg",
  },
  {
    slug: "road-rules",
    path: "/car-image/image-1.jpg",
    filename: "category-road-rules.jpg",
  },
  {
    slug: "car-guides",
    path: "/popular-city/image-2.jpg",
    filename: "category-car-guides.jpg",
  },
  {
    slug: "travel-tips",
    path: "/landing-page/hero-aerial.jpg",
    filename: "category-travel-tips.jpg",
  },
] as const;

export function categorySeedImage(slug: string | null) {
  if (!slug) return CATEGORY_SEED_IMAGES[0];
  return (
    CATEGORY_SEED_IMAGES.find((item) => item.slug === slug) ??
    CATEGORY_SEED_IMAGES[0]
  );
}
