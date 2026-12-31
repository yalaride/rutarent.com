import { defineArrayMember, defineField, defineType } from "sanity";

const richTextBlock = defineArrayMember({
  type: "block",
  styles: [
    { title: "Normal", value: "normal" },
    { title: "H2", value: "h2" },
    { title: "H3", value: "h3" },
  ],
  lists: [
    { title: "Bullet", value: "bullet" },
    { title: "Numbered", value: "number" },
  ],
  marks: {
    decorators: [
      { title: "Strong", value: "strong" },
      { title: "Emphasis", value: "em" },
    ],
    annotations: [
      {
        name: "link",
        type: "object",
        title: "Link",
        fields: [
          defineField({
            name: "href",
            type: "url",
            title: "URL",
            validation: (rule) =>
              rule.uri({
                allowRelative: true,
                scheme: ["http", "https", "mailto", "tel"],
              }),
          }),
        ],
      },
    ],
  },
});

export const rentalGuideType = defineType({
  name: "rentalGuide",
  title: "Landing Rental Guide",
  type: "document",
  fields: [
    defineField({
      name: "country",
      title: "Country",
      type: "reference",
      to: [{ type: "country" }],
      validation: (rule) => rule.required(),
    }),
    // English only for now; ready for multi-language later
    defineField({
      name: "language",
      title: "Language",
      type: "string",
      initialValue: "en",
      options: {
        list: [{ title: "English", value: "en" }],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "title",
      title: "Title",
      type: "array",
      of: [richTextBlock],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "array",
      of: [richTextBlock],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "table",
      title: "Rental Guide Table",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "rentalGuideRow",
          title: "Location Row",
          fields: [
            defineField({
              name: "name",
              title: "Location",
              type: "array",
              of: [richTextBlock],
              validation: (rule) => rule.required().min(1),
            }),
            defineField({
              name: "whyVisit",
              title: "Why Visit",
              type: "array",
              of: [richTextBlock],
              validation: (rule) => rule.required().min(1),
            }),
            defineField({
              name: "attractions",
              title: "Attractions",
              type: "array",
              of: [richTextBlock],
              validation: (rule) => rule.required().min(1),
            }),
          ],
          preview: {
            select: { blocks: "name" },
            prepare({ blocks }) {
              const text =
                blocks?.[0]?.children
                  ?.map((c: { text?: string }) => c.text)
                  .join("") || "Location Row";
              return { title: text };
            },
          },
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: {
      blocks: "title",
      countryTitle: "country.title",
      countryCode: "country.code",
      language: "language",
    },
    prepare({ blocks, countryTitle, countryCode, language }) {
      const text =
        blocks?.[0]?.children?.map((c: { text?: string }) => c.text).join("") ||
        "Landing Rental Guide";
      const countryLabel = countryTitle || countryCode || "No country";
      return {
        title: text,
        subtitle: `${countryLabel} · ${(language || "en").toUpperCase()}`,
      };
    },
  },
});
