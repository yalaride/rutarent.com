export type SanityPortableText = unknown[];

export interface SanityRentalGuideRow {
  id: string;
  name: SanityPortableText;
  whyVisit: SanityPortableText;
  attractions: SanityPortableText;
}

export interface SanityRentalGuide {
  country: {
    code: string | null;
    title: string;
  };
  language: string;
  title: SanityPortableText;
  description: SanityPortableText;
  table: SanityRentalGuideRow[];
}
