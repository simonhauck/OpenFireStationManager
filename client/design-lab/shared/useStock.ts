import { compareSizes } from "@lab/shared/labels"
import { useMemo } from "react"
import { useClothingItems } from "#/clothing/service/clothingItemsQueries"
import { useClothingLocations } from "#/clothing/service/clothingLocationsQueries"
import {
  useClothingOverview,
  useClothingTypeSizeSummary,
} from "#/clothing/service/clothingOverviewQueries"

export interface SizeStock {
  size: string
  count: number
}

export interface TypeStock {
  typeId: number
  typeName: string
  totalCount: number
  /** Every size of the type known to the station, including count 0 here. */
  sizes: SizeStock[]
}

export interface LocationStock {
  locationId: number
  locationName: string
  kind: "POOL" | "WAESCHE"
  totalCount: number
  types: TypeStock[]
}

/**
 * Stock per pool / laundry location (GET overview/dashboard/location) joined
 * with the sizes that exist station-wide (GET overview/summary/type). The join
 * makes "size 54 exists but none is left here" visible, which today's page
 * silently omits.
 */
export function useStock() {
  const overview = useClothingOverview()
  const summary = useClothingTypeSizeSummary()
  const locations = useClothingLocations()
  const items = useClothingItems()

  const byType = useMemo<TypeStock[]>(
    () =>
      (summary.data ?? [])
        .map((type) => ({
          typeId: type.typeId,
          typeName: type.typeName,
          totalCount: type.totalCount,
          sizes: type.sizeGroupSummary
            .flatMap((group) => group.sizes)
            .sort((a, b) => compareSizes(a.size, b.size)),
        }))
        .sort((a, b) => a.typeName.localeCompare(b.typeName, "de")),
    [summary.data],
  )

  const byLocation = useMemo<LocationStock[]>(
    () =>
      (overview.data ?? []).map((location) => {
        const kind = locations.data?.find((l) => l.id === location.locationId)
        return {
          locationId: location.locationId,
          locationName: location.locationName,
          kind: kind?.type === "WAESCHE" ? "WAESCHE" : "POOL",
          totalCount: location.totalCount,
          types: byType.map((type) => {
            const here = location.types.find((t) => t.typeId === type.typeId)
            const counts = new Map(
              here?.sizeGroupSummary
                .flatMap((group) => group.sizes)
                .map((size) => [size.size, size.count]),
            )
            return {
              typeId: type.typeId,
              typeName: type.typeName,
              totalCount: here?.totalCount ?? 0,
              sizes: type.sizes.map(({ size }) => ({
                size,
                count: counts.get(size) ?? 0,
              })),
            }
          }),
        }
      }),
    [overview.data, locations.data, byType],
  )

  const pools = byLocation.filter((l) => l.kind === "POOL")
  const laundries = byLocation.filter((l) => l.kind === "WAESCHE")

  /** All pool locations added up: "is there anything I can take?" */
  const poolTotals = useMemo<TypeStock[]>(() => {
    const poolLocations = byLocation.filter((l) => l.kind === "POOL")
    return byType.map((type) => {
      const inPools = poolLocations.flatMap((l) =>
        l.types.filter((t) => t.typeId === type.typeId),
      )
      return {
        ...type,
        totalCount: inPools.reduce((sum, t) => sum + t.totalCount, 0),
        sizes: type.sizes.map(({ size }) => ({
          size,
          count: inPools.reduce(
            (sum, t) =>
              sum + (t.sizes.find((s) => s.size === size)?.count ?? 0),
            0,
          ),
        })),
      }
    })
  }, [byLocation, byType])

  const allItems = items.data ?? []
  return {
    isLoading: overview.isLoading || summary.isLoading || locations.isLoading,
    isError: overview.isError || summary.isError,
    /** Station-wide stock per type, every location (Klamotten Management). */
    byType,
    byLocation,
    pools,
    laundries,
    poolTotals,
    totals: {
      all: allItems.length,
      pool: pools.reduce((sum, l) => sum + l.totalCount, 0),
      laundry: laundries.reduce((sum, l) => sum + l.totalCount, 0),
      lockers: allItems.filter((i) => i.location?.type === "PERSONAL").length,
      withoutLocation: allItems.filter((i) => !i.location).length,
    },
  }
}
