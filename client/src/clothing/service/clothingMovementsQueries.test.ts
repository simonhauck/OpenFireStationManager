import { QueryClient } from "@tanstack/react-query"
import { describe, expect, it } from "vitest"

import { checkoutMutation } from "#/clothing/checkout/service/checkoutQueries"
import { inventoryReconciliationExecuteMutation } from "#/clothing/inventory-reconciliation/service/inventoryReconciliationQueries"
import { relocationMutation } from "#/clothing/relocation/service/relocationQueries"
import { returnMutation } from "#/clothing/return/service/returnQueries"
import {
  deleteClothingItemMutation,
  updateClothingItemMutation,
} from "#/clothing/service/clothingItemsQueries"
import { deleteClothingLocationMutation } from "#/clothing/service/clothingLocationsQueries"
import { getClothingMovementsQuery } from "./clothingMovementsQueries"

const { queryKey } = getClothingMovementsQuery({ page: 1, size: 25 })

describe("movement history cache", () => {
  it.each([
    ["checkout", checkoutMutation],
    ["return", returnMutation],
    ["relocation", relocationMutation],
    ["inventory reconciliation", inventoryReconciliationExecuteMutation],
    ["item update", updateClothingItemMutation],
    ["item deletion", deleteClothingItemMutation],
    ["location deletion", deleteClothingLocationMutation],
  ])("is refreshed after %s", async (_, createMutation) => {
    const queryClient = new QueryClient()
    queryClient.setQueryData(queryKey, {
      items: [],
      page: 1,
      size: 25,
      totalItems: 0,
    })

    // Only the invalidation is of interest; it does not depend on real data.
    const { onSuccess } = createMutation(queryClient) as unknown as {
      onSuccess: (data: unknown, variables: unknown) => Promise<void>
    }
    await onSuccess({}, { id: 1 })

    expect(queryClient.getQueryState(queryKey)?.isInvalidated).toBe(true)
  })
})
