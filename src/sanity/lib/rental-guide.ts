import "server-only";

import { defineQuery } from "next-sanity";
import { z } from "zod";

import { sanityClient } from "@/sanity/lib/client";

const portableTextSchema = z
  .array(z.unknown())
  .nullish()
  .transform((value) => value ?? []);

const rentalGuideRowSchema = z.object({
  id: z.string().min(1),
  name: portableTextSchema,
  whyVisit: portableTextSchema,
  attractions: portableTextSchema,
});

const rentalGuideSchema = z.object({
  country: z.object({
    code: z.string().nullable(),
    title: z.string().min(1),
  }),
  language: z
    .string()
    .nullable()
    .optional()
    .transform((value) => value?.trim() || "en"),
  title: portableTextSchema,
  description: portableTextSchema,
  table: z
    .array(rentalGuideRowSchema)
    .nullish()
    .transform((value) => value ?? []),
});

type SanityRentalGuide = z.infer<typeof rentalGuideSchema>;

const fetchOptions = { cache: "no-store" as const };

const rentalGuideByCountryQuery = defineQuery(
  `coalesce(
    *[_type == "rentalGuide" && lower(country->code) == $countryCode && language == $locale][0],
    *[_type == "rentalGuide" && lower(country->code) == $countryCode && coalesce(language, "en") == "en"][0]
  ) {
    "country": country->{ code, title },
    language,
    title,
    description,
    "table": table[]{
      "id": _key,
      name,
      whyVisit,
      attractions
    }
  }`,
);

export async function getSanityRentalGuideByCountry(
  countryCode: string,
  locale: string = "en",
): Promise<SanityRentalGuide | null> {
  if (!sanityClient) return null;

  const row = await sanityClient.fetch(
    rentalGuideByCountryQuery,
    {
      countryCode: countryCode.toLowerCase(),
      locale: locale.toLowerCase(),
    },
    fetchOptions,
  );

  return row ? rentalGuideSchema.parse(row) : null;
}
