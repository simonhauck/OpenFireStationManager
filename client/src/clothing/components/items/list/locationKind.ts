import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import type { ClothingLocation } from "#/clothing/model/clothingLocations"

/** Kind of place a garment is at; NONE without a Standort. */
export type LocationKind = ClothingLocation["type"] | "NONE"

export type LocationKindFilter = LocationKind | "ALL"

const FILTER_LABELS: Record<LocationKindFilter, string> = {
  ALL: "Alle",
  POOL: "Pool",
  WAESCHE: "Wäsche",
  PERSONAL: "Spind",
  OTHER: "Sonstiges",
  NONE: "Ohne",
}

export function matchesLocationKind(
  item: ResolvedClothingItem,
  filter: LocationKindFilter,
): boolean {
  return filter === "ALL" || locationKindOf(item) === filter
}

/** The filters with the number of items behind each of them. */
export function locationKindOptions(items: ResolvedClothingItem[]) {
  return (Object.keys(FILTER_LABELS) as LocationKindFilter[]).map((value) => ({
    value,
    label: FILTER_LABELS[value],
    count: items.filter((item) => matchesLocationKind(item, value)).length,
  }))
}

function locationKindOf(item: ResolvedClothingItem): LocationKind {
  return item.location?.type ?? "NONE"
}
