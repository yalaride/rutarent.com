import type { RawSearchParams } from "@/domain/catalog/params";

export const HEADER_SEARCH_FILTER_KEYS = [
  "q",
  "make",
  "model",
  "bodyType",
  "body",
  "deposit",
  "term",
  "pickup",
  "seats",
  "keyword",
  "order",
  "sort",
  "page",
  "limit",
] as const;

function firstValue(value: string | string[] | undefined) {
  const first = Array.isArray(value) ? value[0] : value;
  if (!first) return undefined;
  const trimmed = first.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function hasHeaderSearchFilters(raw: RawSearchParams) {
  return HEADER_SEARCH_FILTER_KEYS.some((key) => Boolean(firstValue(raw[key])));
}

export function hasHeaderSearchParams(params: {
  get(key: string): string | null;
}) {
  return HEADER_SEARCH_FILTER_KEYS.some((key) => {
    const value = params.get(key);
    return value !== null && value !== "";
  });
}
