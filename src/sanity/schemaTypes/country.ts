import { defineField, defineType } from "sanity";

import { sanityApiVersion } from "@/sanity/env";

export const countryType = defineType({
  name: "country",
  title: "Country",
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
      validation: (rule) =>
        rule.required().custom(async (slug, context) => {
          const current = slug?.current;
          if (!current) return true;

          const client = context.getClient({ apiVersion: sanityApiVersion });
          const id = context.document?._id?.replace(/^drafts\./, "");
          const taken = await client.fetch<boolean>(
            `count(*[_type == "country" && slug.current == $slug && !(_id in [$id, "drafts." + $id])]) > 0`,
            { slug: current, id: id ?? "" },
          );

          return taken ? "A country with that slug already exists." : true;
        }),
    }),
    defineField({
      name: "code",
      title: "Country code",
      type: "string",
      description: "Optional short code, such as ae or gb.",
    }),
  ],
  preview: {
    select: { title: "title", slug: "slug.current", code: "code" },
    prepare({ title, slug, code }) {
      return {
        title,
        subtitle: [code, slug].filter(Boolean).join(" · "),
      };
    },
  },
});
