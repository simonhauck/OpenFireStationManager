import { keepPreviousData, queryOptions } from "@tanstack/react-query"

import { client, ensureData } from "#/api/client"
import { queryKeys } from "#/api/queryKeys"
import type {
  ClothingMovementPage,
  ListClothingMovementsParams,
} from "#/clothing/model/clothingMovements"

export const getClothingMovementsQuery = (
  params: ListClothingMovementsParams,
) =>
  queryOptions({
    queryKey: queryKeys.clothingMovements(params),
    queryFn: async (): Promise<ClothingMovementPage> => {
      const { data, error } = await client.GET("/api/clothing/movements", {
        params: { query: params },
      })
      return ensureData(data, error, "GET /api/clothing/movements")
    },
    // Keeps the table in place while another page is loading.
    placeholderData: keepPreviousData,
  })
