import { describe, expect, it } from "vitest"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import type { ClothingLocation } from "#/clothing/model/clothingLocations"
import { testMetaData } from "#/test/renderWithQueryClient"
import { locationKindOptions, matchesLocationKind } from "./locationKind"

function itemAt(type: ClothingLocation["type"] | undefined) {
  const item: ResolvedClothingItem = {
    clothingItem: { id: 1, typeId: 1, size: "M", metaData: testMetaData },
    clothingType: { id: 1, name: "Jacke", metaData: testMetaData },
    location:
      type === undefined
        ? undefined
        : {
            id: 1,
            name: "Ort",
            comment: "",
            type,
            onlyVisibleForKleiderwart: false,
            metaData: testMetaData,
          },
  }
  return item
}

describe("matchesLocationKind", () => {
  it("compares the kind of the item's Standort", () => {
    expect(matchesLocationKind(itemAt("POOL"), "POOL")).toBe(true)
    expect(matchesLocationKind(itemAt("WAESCHE"), "POOL")).toBe(false)
  })

  it("finds items without a Standort", () => {
    expect(matchesLocationKind(itemAt(undefined), "NONE")).toBe(true)
    expect(matchesLocationKind(itemAt("POOL"), "NONE")).toBe(false)
  })
})

describe("locationKindOptions", () => {
  it("counts the items behind each filter", () => {
    const options = locationKindOptions([
      itemAt("POOL"),
      itemAt("POOL"),
      itemAt(undefined),
    ])

    expect(
      Object.fromEntries(options.map(({ value, count }) => [value, count])),
    ).toEqual({ ALL: 3, POOL: 2, WAESCHE: 0, PERSONAL: 0, OTHER: 0, NONE: 1 })
  })
})
