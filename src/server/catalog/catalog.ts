import "server-only";

import { makeFromToken } from "@/domain/catalog/directory";
import { findListing, findListingById, makeOptions, modelOptions, searchListings } from "@/domain/catalog/search";
import { suggestSearches } from "@/domain/catalog/suggestions";
import type { ListingPage, SearchSuggestion, VehicleListing, VehicleSearchQuery } from "@/domain/catalog/types";
import { isRemoteCatalog } from "@/lib/config/env";
import {
  getRemoteListing,
  getRemoteListingById,
  listRemoteMakes,
  listRemoteModels,
  listRemoteSuggestions,
  searchRemoteCatalog,
} from "@/server/catalog/remote-catalog";

/**
 * Catalog service used by pages and `/api/v1` handlers.
 * Transport lives in `remote-catalog`. Validation lives in `domain/catalog/contract`.
 * This file only chooses the source.
 */
export async function searchCatalog(
  query: VehicleSearchQuery,
  options?: { allCities?: boolean },
): Promise<ListingPage> {
  if (!isRemoteCatalog) return searchListings(query, options);
  return searchRemoteCatalog(query);
}

export async function getListing(
  country: string,
  city: string,
  slug: string,
  locale: VehicleSearchQuery["locale"] = "en",
): Promise<VehicleListing | undefined> {
  if (!isRemoteCatalog) return findListing(country, city, slug);
  return getRemoteListing(country, city, slug, locale);
}

export async function getListingById(
  id: string,
  country?: string,
  city?: string,
  locale: VehicleSearchQuery["locale"] = "en",
): Promise<VehicleListing | undefined> {
  if (!isRemoteCatalog) return findListingById(id);
  return getRemoteListingById(id, country, city, locale);
}

export async function getListingForPath(input: {
  country: string;
  city: string;
  locale?: VehicleSearchQuery["locale"];
  makeToken: string;
  modelToken?: string;
  year?: number;
  id?: string;
}): Promise<VehicleListing | undefined> {
  const make = makeFromToken(input.makeToken);
  if (!make) return undefined;

  if (input.id) {
    const byId = await getListingById(
      input.id,
      input.country,
      input.city,
      input.locale,
    );
    if (
      byId &&
      byId.country === input.country &&
      byId.city === input.city &&
      byId.makeSlug === make.slug &&
      (!input.modelToken ||
        byId.modelSlug === input.modelToken.toLowerCase()) &&
      (input.year === undefined ||
        byId.year === undefined ||
        byId.year === input.year)
    ) {
      return byId;
    }
  }

  if (!input.modelToken) return undefined;

  const listing = await getListing(
    input.country,
    input.city,
    `${make.slug}-${input.modelToken.toLowerCase()}`,
    input.locale,
  );
  return listing &&
    (input.year === undefined ||
      listing.year === undefined ||
      listing.year === input.year)
    ? listing
    : undefined;
}

export async function listMakes(country: string, city: string) {
  if (!isRemoteCatalog) return makeOptions(country, city);
  return listRemoteMakes(country, city);
}

const MAKE_COUNT_PAGE_SIZE = 48;
const MAKE_COUNT_PAGE_CAP = 100;

export async function countListingsByMake(
  country: string,
  city: string,
  locale: VehicleSearchQuery["locale"],
) {
  const counts = new Map<string, number>();
  let page = 1;

  while (page <= MAKE_COUNT_PAGE_CAP) {
    const result = await searchCatalog({
      country,
      city,
      locale,
      sort: "recommended",
      page,
      limit: MAKE_COUNT_PAGE_SIZE,
    });

    for (const listing of result.items) {
      counts.set(listing.makeSlug, (counts.get(listing.makeSlug) ?? 0) + 1);
    }

    if (
      result.items.length === 0 ||
      page * result.limit >= result.total
    ) {
      break;
    }

    page += 1;
  }

  return counts;
}

export async function listModels(country: string, city: string) {
  if (!isRemoteCatalog) return modelOptions(country, city);
  return listRemoteModels(country, city);
}

export async function listSuggestions(country: string, city: string, q: string): Promise<SearchSuggestion[]> {
  if (!isRemoteCatalog) {
    return suggestSearches({ q, makes: makeOptions(country, city), models: modelOptions(country, city) });
  }
  return listRemoteSuggestions(country, city, q);
}
