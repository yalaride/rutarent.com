import type { Template } from "sanity";

export const schemaTemplates: Template[] = [
  {
    id: "category-by-country",
    title: "Category by country",
    schemaType: "category",
    parameters: [{ name: "countryId", type: "string" }],
    value: ({ countryId }: { countryId: string }) => ({
      country: { _type: "reference", _ref: countryId },
    }),
  },
  {
    id: "blog-by-category",
    title: "Blog by category",
    schemaType: "blog",
    parameters: [
      { name: "countryId", type: "string" },
      { name: "categoryId", type: "string" },
    ],
    value: ({
      countryId,
      categoryId,
    }: {
      countryId: string;
      categoryId: string;
    }) => ({
      country: { _type: "reference", _ref: countryId },
      category: { _type: "reference", _ref: categoryId },
      publishedAt: new Date().toISOString(),
      featured: false,
    }),
  },
];
