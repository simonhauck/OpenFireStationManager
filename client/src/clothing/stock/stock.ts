import type {
  ClothingLocationSizeSummary,
  ClothingTypeSizeSummary,
} from "#/clothing/model/overview"
import { compareSizes } from "./compareSizes"

export interface SizeStock {
  size: string
  count: number
}

/** Related sizes as the server groups them, e.g. everything in "XL". */
export interface SizeGroupStock {
  name: string
  sizes: SizeStock[]
}

export interface TypeStock {
  typeId: number
  typeName: string
  totalCount: number
  groups: SizeGroupStock[]
}

export interface LocationStock {
  locationId: number
  locationName: string
  totalCount: number
  types: TypeStock[]
}

/** Station-wide stock per type, types by name and sizes in reading order. */
export function stockByType(summary: ClothingTypeSizeSummary[]): TypeStock[] {
  return summary
    .map((type) => ({
      typeId: type.typeId,
      typeName: type.typeName,
      totalCount: type.totalCount,
      groups: type.sizeGroupSummary.map(({ name, sizes }) => ({
        name,
        sizes: [...sizes].sort((a, b) => compareSizes(a.size, b.size)),
      })),
    }))
    .sort((a, b) => a.typeName.localeCompare(b.typeName, "de"))
}

/**
 * Stock per location, with every type and size the station owns. The overview
 * of a location only names what lies there; joined with the station-wide
 * sizes, "size 54 exists but none is left here" becomes visible as 0.
 */
export function stockByLocation(
  overview: ClothingLocationSizeSummary[],
  types: TypeStock[],
): LocationStock[] {
  return overview.map((location) => ({
    locationId: location.locationId,
    locationName: location.locationName,
    totalCount: location.totalCount,
    types: types.map((type) => {
      const here = location.types.find(({ typeId }) => typeId === type.typeId)
      const counts = new Map(
        (here?.sizeGroupSummary ?? [])
          .flatMap((group) => group.sizes)
          .map(({ size, count }) => [size, count]),
      )
      return {
        typeId: type.typeId,
        typeName: type.typeName,
        totalCount: here?.totalCount ?? 0,
        groups: type.groups.map(({ name, sizes }) => ({
          name,
          sizes: sizes.map(({ size }) => ({
            size,
            count: counts.get(size) ?? 0,
          })),
        })),
      }
    }),
  }))
}
