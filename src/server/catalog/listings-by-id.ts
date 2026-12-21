import "server-only";

import type { VehicleListing } from "@/domain/catalog/types";
import { getListingById } from "@/server/catalog/catalog";

export async function getListingsByIds(ids: string[]): Promise<VehicleListing[]> {
  const unique = [...new Set(ids.filter((id) => id.trim().length > 0))].slice(0, 48);
  const found = await Promise.all(unique.map((id) => getListingById(id)));
  return found.filter((listing): listing is VehicleListing => Boolean(listing));
}
