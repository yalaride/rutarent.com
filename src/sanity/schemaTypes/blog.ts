import { defineField, defineType } from "sanity";

import { sanityApiVersion } from "@/sanity/env";

type Ref = { _ref?: string };

export const blogType = defineType({
  name: "blog",
  title: "Blog",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "country",
      title: "Country",
      type: "reference",
      to: [{ type: "country" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "author",
      title: "Author",
      type: "reference",
      to: [{ type: "author" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      to: [{ type: "category" }],
      options: {
        filter: ({ document }) => {
          const countryId = (document.country as Ref | undefined)?._ref;
          if (!countryId) return { filter: '_id == ""' };
          return {
            filter: "country._ref == $countryId",
            params: { countryId },
          };
        },
      },
      validation: (rule) =>
        rule.required().custom(async (category, context) => {
          const categoryId = (category as Ref | undefined)?._ref;
          const countryId = (context.document?.country as Ref | undefined)?._ref;
          if (!categoryId || !countryId) return true;

          const client = context.getClient({ apiVersion: sanityApiVersion });
          const categoryCountryId = await client.fetch<string | null>(
            `*[_id == $categoryId][0].country._ref`,
            { categoryId },
          );

          return categoryCountryId === countryId
            ? true
            : "Pick a category that belongs to the selected country.";
        }),
    }),
    defineField({
      name: "excerpt",
      title: "Excerpt",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "coverImage",
      title: "Cover image",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "publishedAt",
      title: "Published at",
      type: "datetime",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "featured",
      title: "Feature this blog",
      type: "boolean",
      description: "Show this post in the blog hero slider. More than one post can be featured.",
      initialValue: false,
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "array",
      of: [
        { type: "block" },
        {
          type: "image",
          options: { hotspot: true },
        },
      ],
    }),
    defineField({
      name: "faqIntro",
      title: "FAQ intro",
      type: "string",
      description:
        "Optional line under Frequently Asked Questions on the article page.",
    }),
    defineField({
      name: "faqs",
      title: "FAQs",
      type: "array",
      description:
        "Shown on the article page below the post, above related posts in the same category.",
      of: [
        {
          type: "object",
          name: "blogFaq",
          title: "FAQ",
          fields: [
            defineField({
              name: "question",
              title: "Question",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "answer",
              title: "Answer",
              type: "text",
              rows: 4,
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: { title: "question", subtitle: "answer" },
          },
        },
      ],
    }),
  ],
  preview: {
    select: {
      title: "title",
      country: "country.title",
      category: "category.title",
      author: "author.name",
      featured: "featured",
      media: "coverImage",
    },
    prepare({ title, country, category, author, featured, media }) {
      return {
        title,
        subtitle: [featured ? "Featured" : null, country, category, author]
          .filter(Boolean)
          .join(" · "),
        media,
      };
    },
  },
});
