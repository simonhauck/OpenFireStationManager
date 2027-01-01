import { useMemo } from "react"
import {
  useClothingOverview,
  useClothingTypeSizeSummary,
} from "#/clothing/service/clothingOverviewQueries"
import { stockByLocation, stockByType } from "./stock"

/** Station-wide stock per type. */
export function useTypeStock() {
  const { data, isLoading, isError } = useClothingTypeSizeSummary()
  const types = useMemo(() => stockByType(data ?? []), [data])

  return { types, isLoading, isError }
}

/** What lies in each pool and laundry location. */
export function useLocationStock() {
  const overview = useClothingOverview()
  const typeStock = useTypeStock()
  const locations = useMemo(
    () => stockByLocation(overview.data ?? [], typeStock.types),
    [overview.data, typeStock.types],
  )

  return {
    locations,
    isLoading: overview.isLoading || typeStock.isLoading,
    isError: overview.isError || typeStock.isError,
  }
}
