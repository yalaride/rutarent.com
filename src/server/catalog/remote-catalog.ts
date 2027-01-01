import "server-only";

import {
  vehicleListingSchema,
} from "@/domain/catalog/contract";
import {
  BODY_TYPES,
  type SearchSuggestion,
  type VehicleListing,
  type VehicleSearchQuery,
} from "@/domain/catalog/types";
import { getCountry } from "@/domain/geo/markets";
import { isCurrencyCode } from "@/domain/currency/currencies";
import { z } from "zod";
import { fetchUpstream, rejectContract } from "@/server/catalog/upstream";
import { ApiClientError } from "@/server/http/envelope";
import { resolveRemoteMarketCode } from "@/server/reference/remote-reference";

const searchResultSchema = z.object({
  hits: z.array(
    z.object({
      id: z.string(),
      marketCode: z.string(),
      locationSlug: z.string(),
      currency: z.string().nullable(),
      priceAmount: z.number().nullable(),
      coverUrl: z.string().nullable(),
      organizationName: z.string(),
      attrs: z.record(z.string(), z.unknown()),
    }),
  ),
  found: z.number(),
  page: z.number(),
  limit: z.number(),
});
type SearchHit = z.infer<typeof searchResultSchema>["hits"][number];
type SearchResult = z.infer<typeof searchResultSchema>;

type RemoteVehicleListing = VehicleListing & { images?: string[] };

const publicListingSchema = z.object({
  id: z.string(),
  marketCode: z.string(),
  countryCode: z.string(),
  locationSlug: z.string(),
  currency: z.string().nullable(),
  priceAmount: z.number().nullable(),
  details: z.record(z.string(), z.unknown()),
  cover: z.object({ url: z.string().nullable() }).nullable(),
  media: z.array(z.object({ url: z.string().nullable() })).default([]),
  dealer: z.object({ name: z.string() }),
});
type PublicListing = z.infer<typeof publicListingSchema>;

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function number(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function slug(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function bodyType(value: string): VehicleListing["bodyType"] {
  const normalized = slug(value);
  if ((BODY_TYPES as readonly string[]).includes(normalized)) {
    return normalized as VehicleListing["bodyType"];
  }
  if (normalized.includes("sport")) return "sports";
  if (normalized.includes("lux")) return "luxury";
  return "economy";
}

function currencyCode(value: string | null, country: string): VehicleListing["currency"] {
  if (value && isCurrencyCode(value)) return value;
  return getCountry(country)?.currency ?? "USD";
}

function mapSearchHit(
  hit: SearchHit,
  country = hit.marketCode,
  city = hit.locationSlug,
): RemoteVehicleListing {
  const attrs = hit.attrs ?? {};
  const make = text(attrs.brand);
  const model = text(attrs.model);
  const body = text(attrs.bodyType);
  const deliveryOptions = Array.isArray(attrs.deliveryOptions) ? attrs.deliveryOptions : [];
  const seats = number(attrs.seats) ?? 4;
  const price = hit.priceAmount ?? 0;
  return {
    id: hit.id,
    slug: `${slug(make)}-${slug(model)}`,
    country,
    city,
    currency: currencyCode(hit.currency, country),
    make,
    makeSlug: slug(make),
    model,
    modelSlug: slug(model),
    year: number(attrs.modelYear),
    bodyType: bodyType(body),
    seats,
    transmission: text(attrs.transmission).toLowerCase() === "manual" ? "manual" : "automatic",
    dailyPriceMinor: price,
    monthlyPriceMinor: null,
    depositRequired: false,
    airportDelivery: deliveryOptions.some(
      (item) => typeof item === "string" && item.toLowerCase().includes("airport"),
    ),
    supplier: hit.organizationName,
    featured: false,
    searchText: [make, model, body, hit.organizationName, hit.locationSlug].filter(Boolean).join(" ").toLowerCase(),
    images: hit.coverUrl ? [hit.coverUrl] : [],
  };
}

function mapPublicListing(
  listing: PublicListing,
  country = listing.countryCode,
  city = listing.locationSlug,
): RemoteVehicleListing {
  const details = listing.details ?? {};
  const make = text(details.brand);
  const model = text(details.model);
  const body = text(details.bodyType);
  const price = listing.priceAmount ?? 0;
  const converted = vehicleListingSchema.safeParse({
    id: listing.id,
    slug: `${slug(make)}-${slug(model)}`,
    country,
    city,
    currency: currencyCode(listing.currency, country),
    make,
    makeSlug: slug(make),
    model,
    modelSlug: slug(model),
    year: number(details.modelYear),
    bodyType: bodyType(body),
    seats: number(details.seats) ?? 4,
    transmission: text(details.transmission).toLowerCase() === "manual" ? "manual" : "automatic",
    dailyPriceMinor: price,
    monthlyPriceMinor: number((details.rates as Record<string, unknown> | undefined)?.month) ?? null,
    depositRequired:
      (number(details.depositAmount) ?? 0) > 0,
    airportDelivery: Array.isArray(details.deliveryOptions) && details.deliveryOptions.some(
      (item) => typeof item === "string" && item.toLowerCase().includes("airport"),
    ),
    supplier: listing.dealer.name,
    featured: false,
    searchText: [make, model, body, listing.dealer.name, city].filter(Boolean).join(" ").toLowerCase(),
    images: listing.media.flatMap((item) => (item.url ? [item.url] : [])),
  });
  if (!converted.success) rejectContract(converted.error);
  return converted.data;
}

async function searchRemote(query: VehicleSearchQuery): Promise<SearchResult> {
  let market: string;
  try {
    market = await resolveRemoteMarketCode(query.country);
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) {
      return { hits: [], found: 0, page: query.page, limit: query.limit };
    }
    throw error;
  }
  const params = new URLSearchParams({
    market,
    assetType: "car",
    offering: "rent",
    locationSlug: query.city,
    sort: query.sort === "price_asc" ? "price_asc" : query.sort === "price_desc" ? "price_desc" : "updated_desc",
    page: String(query.page),
    limit: String(Math.min(query.limit, 50)),
  });
  if (query.q) params.set("q", query.q);
  if (query.make) params.set("brand", query.make);
  if (query.model) params.set("model", query.model);
  if (query.bodyType) params.set("bodyType", query.bodyType);
  if (query.seats) params.set("seats", String(query.seats));
  const parsed = searchResultSchema.safeParse(
    await fetchUpstream(`/api/v1/search/public/listings?${params.toString()}`, {
      headers: { "X-Language": query.locale },
    }),
  );
  if (!parsed.success) rejectContract(parsed.error);
  return parsed.data;
}

async function listingFromSearch(
  id: string,
  country?: string,
  city?: string,
  locale: VehicleSearchQuery["locale"] = "en",
) {
  if (!country || !city) return undefined;
  const result = await searchRemote({
    country,
    city,
    locale,
    sort: "recommended",
    page: 1,
    limit: 50,
  });
  const hit = result.hits.find((item) => item.id === id);
  return hit ? mapSearchHit(hit, country, city) : undefined;
}

export async function searchRemoteCatalog(query: VehicleSearchQuery) {
  const result = await searchRemote(query);
  return {
    items: result.hits.map((hit) => mapSearchHit(hit, query.country, query.city)),
    total: result.found,
    page: result.page,
    limit: result.limit,
  };
}

export async function getRemoteListing(
  country: string,
  city: string,
  slug: string,
  locale: VehicleSearchQuery["locale"] = "en",
) {
  const result = await searchRemote({
    country,
    city,
    locale,
    sort: "recommended",
    page: 1,
    limit: 50,
    q: slug.replace(/-/g, " "),
  });
  const hit = result.hits
    .map((item) => mapSearchHit(item, country, city))
    .find((listing) => listing.slug === slug);
  if (!hit) return undefined;
  return getRemoteListingById(hit.id, country, city, locale);
}

export async function getRemoteListingById(
  id: string,
  country?: string,
  city?: string,
  locale: VehicleSearchQuery["locale"] = "en",
) {
  let payload: unknown;
  try {
    payload = await fetchUpstream(
      `/api/v1/listing/public/listings/${encodeURIComponent(id)}`,
      { headers: { "X-Language": locale } },
    );
  } catch (error) {
    if (
      error instanceof ApiClientError &&
      (error.status === 404 || error.status === 401)
    ) {
      return listingFromSearch(id, country, city, locale);
    }
    throw error;
  }
  if (payload == null) return listingFromSearch(id, country, city, locale);
  const parsed = publicListingSchema.safeParse(payload);
  if (!parsed.success) rejectContract(parsed.error);
  return mapPublicListing(parsed.data, country, city);
}

export async function listRemoteMakes(country: string, city: string) {
  const result = await searchRemote({
    country, city, locale: "en", sort: "recommended", page: 1, limit: 50,
  });
  const makes = new Map<string, { slug: string; name: string }>();
  for (const hit of result.hits.map((item) => mapSearchHit(item, country, city))) {
    if (hit.makeSlug && !makes.has(hit.makeSlug)) {
      makes.set(hit.makeSlug, { slug: hit.makeSlug, name: hit.make });
    }
  }
  return [...makes.values()];
}

export async function listRemoteModels(country: string, city: string) {
  const result = await searchRemote({
    country, city, locale: "en", sort: "recommended", page: 1, limit: 50,
  });
  const models = new Map<string, { slug: string; name: string; makeSlug: string; makeName: string }>();
  for (const hit of result.hits.map((item) => mapSearchHit(item, country, city))) {
    const key = `${hit.makeSlug}:${hit.modelSlug}`;
    if (hit.makeSlug && hit.modelSlug && !models.has(key)) {
      models.set(key, {
        slug: hit.modelSlug,
        name: hit.model,
        makeSlug: hit.makeSlug,
        makeName: hit.make,
      });
    }
  }
  return [...models.values()];
}

export async function listRemoteSuggestions(country: string, city: string, q: string) {
  const result = await searchRemote({
    country, city, locale: "en", sort: "recommended", page: 1, limit: 20, q,
  });
  const suggestions = new Map<string, SearchSuggestion>();
  for (const hit of result.hits.map((item) => mapSearchHit(item, country, city))) {
    if (hit.make) {
      suggestions.set(`make:${hit.makeSlug}`, {
        kind: "make",
        slug: hit.makeSlug,
        label: hit.make,
      });
    }
    if (hit.model) {
      suggestions.set(`model:${hit.makeSlug}:${hit.modelSlug}`, {
        kind: "model",
        slug: hit.modelSlug,
        makeSlug: hit.makeSlug,
        label: `${hit.make} ${hit.model}`,
      });
    }
  }
  return [...suggestions.values()];
}
