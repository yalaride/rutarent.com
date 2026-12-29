import { defineField, defineType } from "sanity";

import { sanityApiVersion } from "@/sanity/env";

type CountryRef = { _ref?: string };

export const categoryType = defineType({
  name: "category",
  title: "Category",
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
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      options: { hotspot: true },
      description: "Shown on the blog category card.",
      validation: (rule) => rule.required(),
    }),
  ],
  validation: (rule) =>
    rule.custom(async (value, context) => {
      const countryRef = (value?.country as CountryRef | undefined)?._ref;
      const slug = (value?.slug as { current?: string } | undefined)?.current;
      if (!countryRef || !slug) return true;

      const client = context.getClient({ apiVersion: sanityApiVersion });
      const id = context.document?._id?.replace(/^drafts\./, "");
      const taken = await client.fetch<boolean>(
        `count(*[
          _type == "category" &&
          country._ref == $countryRef &&
          slug.current == $slug &&
          !(_id in [$id, "drafts." + $id])
        ]) > 0`,
        { countryRef, slug, id: id ?? "" },
      );

      return taken ? "This country already has a category with that slug." : true;
    }),
  preview: {
    select: {
      title: "title",
      country: "country.title",
      slug: "slug.current",
      media: "image",
    },
    prepare({ title, country, slug, media }) {
      return {
        title,
        subtitle: [country, slug].filter(Boolean).join(" · "),
        media,
      };
    },
  },
});
