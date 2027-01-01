const emptyToUndefined = (value: string | undefined) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

export const SANITY_DATASETS = ["staging", "production"] as const;

export type SanityDataset = (typeof SANITY_DATASETS)[number];

const parseDataset = (value: string | undefined): SanityDataset | undefined => {
  return value === "staging" || value === "production" ? value : undefined;
};

/**
 * Project ID and dataset are public. They appear in Studio and in Content API URLs.
 * Leave the project ID empty until a Sanity project exists.
 * Local and staging deploys read `staging`. Production deploys set `production`.
 */
export const sanityProjectId = emptyToUndefined(
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
);
export const sanityDataset =
  parseDataset(emptyToUndefined(process.env.NEXT_PUBLIC_SANITY_DATASET)) ??
  "staging";
export const sanityApiVersion =
  emptyToUndefined(process.env.NEXT_PUBLIC_SANITY_API_VERSION) ?? "2026-03-01";

export const isSanityConfigured = Boolean(sanityProjectId);
