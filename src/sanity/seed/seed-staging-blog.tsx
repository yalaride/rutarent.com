"use client";

import { useEffect } from "react";
import { useClient, useCurrentUser, type LayoutProps } from "sanity";

import { sanityApiVersion } from "@/sanity/env";
import {
  stagingAuthorRolePatchId,
  stagingAuthorRolePatches,
  stagingAuthorSocialPatchId,
  stagingAuthorSocialPatches,
  stagingBlogSeedDocuments,
  stagingBlogSeedId,
} from "@/sanity/seed/staging-blog";
import {
  FEATURED_UK_BLOG_IDS,
  stagingFeaturedBlogPatchId,
  ukLongformSeedDocuments,
  ukLongformSeedId,
} from "@/sanity/seed/uk-longform";
import {
  categorySeedImage,
  stagingCategoryImagePatchId,
} from "@/sanity/seed/category-images";
import {
  stagingBlogFaqIntro,
  stagingBlogFaqPatchId,
  stagingBlogFaqs,
} from "@/sanity/seed/staging-faqs";

const UK_COUNTRY_ID = "country-gb";
const UK_PATCH_ID = "seed-blog-uk-country";

type BlogRow = {
  _id: string;
  categorySlug: string | null;
};

type CategoryRow = {
  _id: string;
  slug: string | null;
  hasImage: boolean;
};

async function uploadCategoryImage(
  client: ReturnType<typeof useClient>,
  path: string,
  filename: string,
) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Could not read ${path} for the category image seed.`);
  }
  const blob = await response.blob();
  return client.assets.upload("image", blob, {
    filename,
    contentType: blob.type || "image/jpeg",
  });
}

function SeedStagingBlog() {
  const client = useClient({ apiVersion: sanityApiVersion });
  const user = useCurrentUser();

  useEffect(() => {
    if (!user) return;
    if (client.config().dataset !== "staging") return;

    let cancelled = false;

    async function seed() {
      const existing = await client.getDocument(stagingBlogSeedId);
      if (!existing && !cancelled) {
        const transaction = client.transaction();
        for (const document of stagingBlogSeedDocuments()) {
          transaction.createIfNotExists(document);
        }
        await transaction.commit();
      }

      if (cancelled) return;

      const patched = await client.getDocument(UK_PATCH_ID);
      if (!patched && !cancelled) {
        const blogs = await client.fetch<BlogRow[]>(
          `*[_type == "blog" && country._ref != $ukCountryId]{ _id, "categorySlug": category->slug.current }`,
          { ukCountryId: UK_COUNTRY_ID },
        );
        if (cancelled) return;

        const transaction = client.transaction();
        transaction.createIfNotExists({
          _id: UK_COUNTRY_ID,
          _type: "country",
          title: "United Kingdom",
          code: "gb",
          slug: { _type: "slug", current: "united-kingdom" },
        });
        transaction.createIfNotExists({
          _id: "category-gb-travel-tips",
          _type: "category",
          title: "Travel tips",
          slug: { _type: "slug", current: "travel-tips" },
          description:
            "Planning, pickup, and local driving advice. United Kingdom.",
          country: { _type: "reference", _ref: UK_COUNTRY_ID },
        });
        transaction.createIfNotExists({
          _id: "category-gb-car-guides",
          _type: "category",
          title: "Car guides",
          slug: { _type: "slug", current: "car-guides" },
          description: "Which rental car fits the trip. United Kingdom.",
          country: { _type: "reference", _ref: UK_COUNTRY_ID },
        });

        for (const blog of blogs) {
          const categoryId =
            blog.categorySlug === "car-guides"
              ? "category-gb-car-guides"
              : "category-gb-travel-tips";
          transaction.patch(blog._id, {
            set: {
              country: { _type: "reference", _ref: UK_COUNTRY_ID },
              category: { _type: "reference", _ref: categoryId },
            },
          });
        }

        transaction.createIfNotExists({
          _id: UK_PATCH_ID,
          _type: "seed",
          title: "Staging blogs assigned to United Kingdom",
        });
        await transaction.commit();
      }

      if (cancelled) return;

      const longform = await client.getDocument(ukLongformSeedId);
      if (!longform && !cancelled) {
        const longformTransaction = client.transaction();
        for (const document of ukLongformSeedDocuments()) {
          longformTransaction.createIfNotExists(document);
        }
        await longformTransaction.commit();
      }

      if (cancelled) return;

      const socials = await client.getDocument(stagingAuthorSocialPatchId);
      if (!socials && !cancelled) {
        const socialTransaction = client.transaction();
        for (const author of stagingAuthorSocialPatches()) {
          const document = await client.getDocument(author.id);
          const existing = document?.socialLinks;
          if (!document || (Array.isArray(existing) && existing.length > 0)) {
            continue;
          }
          socialTransaction.patch(author.id, {
            set: { socialLinks: author.socialLinks },
          });
        }
        socialTransaction.createIfNotExists({
          _id: stagingAuthorSocialPatchId,
          _type: "seed",
          title: "Staging author social links",
        });
        await socialTransaction.commit();
      }

      if (cancelled) return;

      const roles = await client.getDocument(stagingAuthorRolePatchId);
      if (!roles && !cancelled) {
        const roleTransaction = client.transaction();
        for (const author of stagingAuthorRolePatches()) {
          const document = await client.getDocument(author.id);
          const existing = document?.role;
          if (!document || (typeof existing === "string" && existing.trim())) {
            continue;
          }
          roleTransaction.patch(author.id, {
            set: { role: author.role },
          });
        }
        roleTransaction.createIfNotExists({
          _id: stagingAuthorRolePatchId,
          _type: "seed",
          title: "Staging author roles",
        });
        await roleTransaction.commit();
      }

      if (cancelled) return;

      const featured = await client.getDocument(stagingFeaturedBlogPatchId);
      if (!featured && !cancelled) {
        const featuredTransaction = client.transaction();
        for (const id of FEATURED_UK_BLOG_IDS) {
          const document = await client.getDocument(id);
          if (!document) continue;
          featuredTransaction.patch(id, { set: { featured: true } });
        }
        featuredTransaction.createIfNotExists({
          _id: stagingFeaturedBlogPatchId,
          _type: "seed",
          title: "Staging featured blog posts",
        });
        await featuredTransaction.commit();
      }

      if (cancelled) return;

      const faqsPatched = await client.getDocument(stagingBlogFaqPatchId);
      if (!faqsPatched && !cancelled) {
        const blogs = await client.fetch<Array<{ _id: string; faqCount: number }>>(
          `*[_type == "blog"]{ _id, "faqCount": count(faqs) }`,
        );
        if (cancelled) return;

        const faqTransaction = client.transaction();
        for (const blog of blogs) {
          if (blog.faqCount > 0) continue;
          faqTransaction.patch(blog._id, {
            set: {
              faqIntro: stagingBlogFaqIntro,
              faqs: stagingBlogFaqs(),
            },
          });
        }
        faqTransaction.createIfNotExists({
          _id: stagingBlogFaqPatchId,
          _type: "seed",
          title: "Staging blog FAQs",
        });
        await faqTransaction.commit();
      }

      if (cancelled) return;

      const categoryImages = await client.getDocument(
        stagingCategoryImagePatchId,
      );
      if (categoryImages || cancelled) return;

      const categories = await client.fetch<CategoryRow[]>(
        `*[_type == "category"]{ _id, "slug": slug.current, "hasImage": defined(image.asset) }`,
      );
      if (cancelled) return;

      const uploaded = new Map<string, string>();
      const imageTransaction = client.transaction();

      for (const category of categories) {
        if (category.hasImage) continue;
        const file = categorySeedImage(category.slug);
        let assetId = uploaded.get(file.filename);
        if (!assetId) {
          const asset = await uploadCategoryImage(
            client,
            file.path,
            file.filename,
          );
          assetId = asset._id;
          uploaded.set(file.filename, assetId);
        }
        imageTransaction.patch(category._id, {
          set: {
            image: {
              _type: "image",
              asset: { _type: "reference", _ref: assetId },
            },
          },
        });
      }

      imageTransaction.createIfNotExists({
        _id: stagingCategoryImagePatchId,
        _type: "seed",
        title: "Staging category images",
      });
      await imageTransaction.commit();
    }

    void seed().catch((error: unknown) => {
      console.error("Could not seed staging blog mock data.", error);
    });

    return () => {
      cancelled = true;
    };
  }, [client, user]);

  return null;
}

export function SeedStagingBlogLayout(props: LayoutProps) {
  return (
    <>
      <SeedStagingBlog />
      {props.renderDefault(props)}
    </>
  );
}
