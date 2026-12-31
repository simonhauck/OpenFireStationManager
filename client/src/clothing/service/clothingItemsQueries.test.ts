import {
  QueryClient,
  type QueryKey,
  QueryObserver,
} from "@tanstack/react-query"
import { describe, expect, it, vi } from "vitest"

import { queryKeys } from "#/api/queryKeys"
import { deleteClothingItemMutation } from "./clothingItemsQueries"

describe("deleteClothingItemMutation", () => {
  it("does not reload the deleted item while its page is still open", async () => {
    const queryClient = new QueryClient()
    const loadItem = vi.fn().mockResolvedValue({})
    const loadList = vi.fn().mockResolvedValue([])
    const observe = (queryKey: QueryKey, queryFn: () => Promise<unknown>) =>
      new QueryObserver(queryClient, { queryKey, queryFn }).subscribe(() => {})
    const unsubscribes = [
      observe(queryKeys.clothingItem(42), loadItem),
      observe(queryKeys.clothingItems(), loadList),
    ]
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0))

    const { onSuccess } = deleteClothingItemMutation(
      queryClient,
    ) as unknown as {
      onSuccess: (data: unknown, id: number) => Promise<void>
    }
    await onSuccess(undefined, 42)

    expect(loadItem).toHaveBeenCalledTimes(1)
    expect(loadList).toHaveBeenCalledTimes(2)
    for (const unsubscribe of unsubscribes) unsubscribe()
  })
})
