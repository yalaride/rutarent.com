import "server-only";

import {
  currencyReferenceSchema,
  languageReferenceSchema,
  marketReferenceSchema,
} from "@/domain/reference/contract";
import { CURRENCY_PER_USD, isCurrencyCode } from "@/domain/currency/currencies";
import { COUNTRIES } from "@/domain/geo/markets";
import { isLocale, LOCALE_NAMES } from "@/domain/geo/locales";
import { z } from "zod";
import { ApiClientError } from "@/server/http/envelope";
import { fetchUpstream, rejectContract } from "@/server/catalog/upstream";

const enabledMarketsSchema = z.object({
  markets: z.array(z.object({ code: z.string(), countryCode: z.string() })),
});
const locationsSchema = z.object({
  locations: z.array(z.object({ slug: z.string() })),
});
const marketConfigSchema = z.object({
  languages: z.array(z.object({ code: z.string() })),
  currencies: z.array(z.object({ code: z.string() })),
});

async function getEnabledMarkets() {
  const parsed = enabledMarketsSchema.safeParse(
    await fetchUpstream("/api/v1/region/public/markets"),
  );
  if (!parsed.success) rejectContract(parsed.error);
  return parsed.data.markets;
}

export async function resolveRemoteMarketCode(countryCode: string): Promise<string> {
  const market = (await getEnabledMarkets()).find(
    (item) => item.countryCode.toLowerCase() === countryCode.toLowerCase(),
  );
  if (!market) {
    throw new ApiClientError(
      "No enabled backend market is configured for this country.",
      "MARKET_NOT_FOUND",
      { status: 404 },
    );
  }
  return market.code;
}

async function getMarketConfig(market: string) {
  const params = new URLSearchParams({ market });
  const parsed = marketConfigSchema.safeParse(
    await fetchUpstream(`/api/v1/region/public/markets/config?${params.toString()}`),
  );
  if (!parsed.success) rejectContract(parsed.error);
  return parsed.data;
}

export async function fetchRemoteMarkets() {
  const enabledMarkets = await getEnabledMarkets();
  const countries = await Promise.all(
    enabledMarkets.map(async (market) => {
      const country = COUNTRIES.find(
        (candidate) => candidate.code === market.countryCode.toLowerCase(),
      );
      if (!country) return undefined;
      const params = new URLSearchParams({ market: market.code });
      const response = locationsSchema.safeParse(
        await fetchUpstream(`/api/v1/region/public/locations?${params.toString()}`),
      );
      if (!response.success) rejectContract(response.error);
      const locationSlugs = new Set(response.data.locations.map((location) => location.slug));
      const cities = country.cities.filter((city) => locationSlugs.has(city.slug));
      return cities.length > 0 ? { ...country, cities } : undefined;
    }),
  );
  const parsed = marketReferenceSchema.safeParse(countries.filter((country) => country));
  if (!parsed.success) rejectContract(parsed.error);
  return parsed.data;
}

export async function fetchRemoteCurrencies() {
  const market = (await getEnabledMarkets())[0];
  if (!market) return [];
  const config = await getMarketConfig(market.code);
  const parsed = currencyReferenceSchema.safeParse(
    config.currencies.flatMap(({ code }) =>
      isCurrencyCode(code) ? [{ code, unitsPerUsd: CURRENCY_PER_USD[code] }] : [],
    ),
  );
  if (!parsed.success) rejectContract(parsed.error);
  return parsed.data;
}

export async function fetchRemoteLanguages() {
  const market = (await getEnabledMarkets())[0];
  if (!market) return [];
  const config = await getMarketConfig(market.code);
  const parsed = languageReferenceSchema.safeParse(
    config.languages.flatMap(({ code }) =>
      isLocale(code)
        ? [{ code, name: LOCALE_NAMES[code], direction: code === "ar" ? "rtl" : "ltr" }]
        : [],
    ),
  );
  if (!parsed.success) rejectContract(parsed.error);
  return parsed.data;
}
