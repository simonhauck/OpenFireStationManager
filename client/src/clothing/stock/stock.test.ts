import { describe, expect, it } from "vitest"
import type {
  ClothingLocationSizeSummary,
  ClothingTypeSizeSummary,
} from "#/clothing/model/overview"
import { stockByLocation, stockByType } from "./stock"

function typeSummary(
  typeId: number,
  typeName: string,
  counts: Record<string, number>,
): ClothingTypeSizeSummary {
  const sizes = Object.entries(counts).map(([size, count]) => ({ size, count }))
  const totalCount = sizes.reduce((sum, { count }) => sum + count, 0)
  return {
    typeId,
    typeName,
    totalCount,
    sizeGroupSummary: [{ name: "Alle", sizes, totalCount }],
  }
}

const jackets = typeSummary(1, "Überjacke", { XL: 1, M: 4 })
const helmets = typeSummary(2, "Helm", { Einheitsgröße: 2 })

describe("stockByType", () => {
  it("orders types by name and sizes from small to large", () => {
    const stock = stockByType([jackets, helmets])

    expect(stock.map(({ typeName }) => typeName)).toEqual(["Helm", "Überjacke"])
    expect(stock[1]?.groups).toEqual([
      {
        name: "Alle",
        sizes: [
          { size: "M", count: 4 },
          { size: "XL", count: 1 },
        ],
      },
    ])
  })
})

describe("stockByLocation", () => {
  const pool: ClothingLocationSizeSummary = {
    locationId: 7,
    locationName: "Pool",
    totalCount: 3,
    types: [typeSummary(1, "Überjacke", { M: 3 })],
  }

  it("lists sizes that exist elsewhere but not at the location as 0", () => {
    const [location] = stockByLocation([pool], stockByType([jackets]))

    expect(location?.types[0]).toMatchObject({
      totalCount: 3,
      groups: [
        {
          name: "Alle",
          sizes: [
            { size: "M", count: 3 },
            { size: "XL", count: 0 },
          ],
        },
      ],
    })
  })

  it("lists types without a piece at the location", () => {
    const [location] = stockByLocation([pool], stockByType([jackets, helmets]))

    expect(location?.types[0]).toMatchObject({
      typeName: "Helm",
      totalCount: 0,
    })
  })
})
