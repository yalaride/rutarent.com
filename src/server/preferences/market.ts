import "server-only";

import { cookies } from "next/headers";

import { getMarket, type Market } from "@/domain/geo/markets";
import { isRemoteCatalog } from "@/lib/config/env";
import { site } from "@/lib/config/site";
import { listResolvedMarkets, resolveMarket } from "@/server/reference/repository";

/** The region the visitor saved. Undefined until they choose one in Display Settings. */
export async function readStoredMarket(): Promise<Market | undefined> {
  const store = await cookies();
  const selected = store.get(site.marketCookie)?.value;
  const separator = selected?.indexOf(":") ?? -1;

  if (selected && separator > 0) {
    const stored = getMarket(selected.slice(0, separator), selected.slice(separator + 1));
    if (!stored) return undefined;
    if (!isRemoteCatalog) return stored;
    return resolveMarket(stored.country, stored.city);
  }

  return undefined;
}

export async function getPreferredMarket(): Promise<Market | undefined> {
  const stored = await readStoredMarket();
  if (stored) return stored;
  if (!isRemoteCatalog) {
    return getMarket(site.defaultCountry, site.defaultCity);
  }

  const markets = await listResolvedMarkets();
  return (
    markets.find((market) => market.country === "us" && market.city === "atlanta") ??
    markets[0]
  );
}
