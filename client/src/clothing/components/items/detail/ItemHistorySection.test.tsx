/** @vitest-environment jsdom */
import { cleanup, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"

import type { ClothingItem } from "#/clothing/model/clothingItems"
import { getClothingMovementsQuery } from "#/clothing/service/clothingMovementsQueries"
import {
  createTestQueryClient,
  renderWithQueryClient,
  testMetaData,
} from "#/test/renderWithQueryClient"
import ItemHistorySection from "./ItemHistorySection"

afterEach(cleanup)

const item: ClothingItem = {
  id: 42,
  typeId: 3,
  size: "52",
  metaData: {
    ...testMetaData,
    createdAt: new Date(2026, 3, 30, 9, 5).toISOString(),
    createdBy: "m.mustermann",
  },
}

describe("ItemHistorySection", () => {
  it("shows when and by whom an item without movements was registered", () => {
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(
      getClothingMovementsQuery({ page: 1, size: 25, itemId: 42 }).queryKey,
      { items: [], page: 1, size: 25, totalItems: 0 },
    )

    renderWithQueryClient(queryClient, <ItemHistorySection item={item} />)

    expect(screen.getByText("Keine Standortwechsel erfasst.")).not.toBeNull()
    expect(screen.getByTestId("item-origin").textContent).toBe(
      "Erfasst am 30.04.2026, 09:05 von m.mustermann",
    )
  })
})
