import {
  type TableSortState,
  useTableSortable,
  useTableSortableState,
} from "@astryxdesign/core/Table"
import { compareSizes, itemBarcode } from "@lab/shared/labels"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useMemo, useState } from "react"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import type { ClothingLocation } from "#/clothing/model/clothingLocations"
import {
  deleteClothingItemMutation,
  useClothingItems,
} from "#/clothing/service/clothingItemsQueries"
import { useClientPagination } from "#/components/base/useClientPagination"
import { formatDate } from "#/lib/date"
import { useMemberNameLookup } from "#/members/service/memberQueries"

/** A garment flattened for tables; `item` is the untouched API object. */
export type ItemRow = {
  id: number
  item: ResolvedClothingItem
  barcode: string | undefined
  manufacturerBarcode: string | undefined
  typeId: number
  typeName: string
  size: string
  locationId: number | undefined
  locationName: string | undefined
  locationType: ClothingLocation["type"] | "NONE"
  memberName: string | undefined
  createdAt: string
}

export type LocationFilter = "ALL" | ItemRow["locationType"]

/**
 * Data side of "Kleidungsstücke": search (comma = AND, as in production),
 * sorting and pagination. `locationFilter` and `typeFilter` are PROPOSALS that
 * only narrow data the page already loads.
 */
export function useItemsTable(
  defaultSort: TableSortState = [{ sortKey: "id", direction: "descending" }],
) {
  const { data, isLoading, isError } = useClothingItems()
  const lookupMemberName = useMemberNameLookup()
  const queryClient = useQueryClient()
  const deletion = useMutation(deleteClothingItemMutation(queryClient))
  const [searchTerm, setSearchTerm] = useState("")
  const [locationFilter, setLocationFilter] = useState<LocationFilter>("ALL")
  const [typeFilter, setTypeFilter] = useState<number>()

  const rows = useMemo<ItemRow[]>(
    () =>
      (data ?? []).map((item) => ({
        id: item.clothingItem.id,
        item,
        barcode: item.clothingItem.barcode ?? undefined,
        manufacturerBarcode: item.clothingItem.manufacturerBarcode ?? undefined,
        typeId: item.clothingType.id,
        typeName: item.clothingType.name,
        size: item.clothingItem.size,
        locationId: item.location?.id,
        locationName: item.location?.name,
        locationType: item.location?.type ?? "NONE",
        memberName: lookupMemberName(item.location?.memberId),
        createdAt: item.clothingItem.metaData.createdAt,
      })),
    [data, lookupMemberName],
  )

  const searched = useMemo(() => {
    const terms = searchTerm
      .toLowerCase()
      .split(",")
      .map((term) => term.trim())
      .filter(Boolean)
    return rows.filter((row) => {
      if (typeFilter !== undefined && row.typeId !== typeFilter) return false
      const haystack = [
        row.id,
        row.barcode ?? "-",
        row.manufacturerBarcode ?? "-",
        row.typeName,
        row.size,
        row.locationName ?? "-",
        row.memberName ?? "",
        formatDate(row.createdAt) ?? "-",
      ]
        .join(" ")
        .toLowerCase()
      return terms.every((term) => haystack.includes(term))
    })
  }, [rows, searchTerm, typeFilter])

  const filtered = useMemo(
    () =>
      locationFilter === "ALL"
        ? searched
        : searched.filter((row) => row.locationType === locationFilter),
    [searched, locationFilter],
  )

  const byText = (key: "barcode" | "locationName" | "memberName") => {
    return (a: ItemRow, b: ItemRow) =>
      (a[key] ?? "").localeCompare(b[key] ?? "", "de", { numeric: true })
  }
  const { sortedData, sortConfig } = useTableSortableState<ItemRow>({
    data: filtered,
    defaultSort,
    allowUnsortedState: false,
    comparators: {
      id: (a, b) => a.id - b.id,
      barcode: byText("barcode"),
      typeName: (a, b) =>
        a.typeName.localeCompare(b.typeName, "de") ||
        compareSizes(a.size, b.size),
      size: (a, b) => compareSizes(a.size, b.size),
      locationName: byText("locationName"),
      memberName: byText("memberName"),
      createdAt: (a, b) => a.createdAt.localeCompare(b.createdAt),
    },
  })
  const sortPlugin = useTableSortable<ItemRow>(sortConfig)
  const pagination = useClientPagination(sortedData)

  const countFor = (type: LocationFilter) =>
    type === "ALL"
      ? searched.length
      : searched.filter((row) => row.locationType === type).length

  return {
    isLoading,
    isError,
    /** Total before any filter; 0 means the database is empty. */
    totalCount: rows.length,
    /** All rows after search, filters and sorting (not paginated). */
    sortedRows: sortedData,
    /** Current page plus Table props: plugins, rowIndexStart, rowCount. */
    pageRows: pagination.pageData,
    rowIndexStart: pagination.rowIndexStart,
    rowCount: pagination.rowCount,
    plugins: { sort: sortPlugin, pagination: pagination.paginationPlugin },
    searchTerm,
    setSearchTerm(term: string) {
      setSearchTerm(term)
      pagination.resetPage()
    },
    locationFilter,
    setLocationFilter(filter: LocationFilter) {
      setLocationFilter(filter)
      pagination.resetPage()
    },
    typeFilter,
    setTypeFilter(typeId: number | undefined) {
      setTypeFilter(typeId)
      pagination.resetPage()
    },
    /** Rows per location type under the current search, for filter labels. */
    countFor,
    deleteItem: (id: number) => deletion.mutateAsync(id),
    barcodeOf: (row: ItemRow) => itemBarcode(row.item),
  }
}
