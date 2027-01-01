import { Badge } from "@astryxdesign/core/Badge"
import {
  pixel,
  proportional,
  type TableColumn,
  useTablePagination,
} from "@astryxdesign/core/Table"
import { hashKey, useQuery } from "@tanstack/react-query"
import { useState } from "react"

import MovementLocationName from "#/clothing/components/history/MovementLocationName"
import MovementPhoneRow from "#/clothing/components/history/MovementPhoneRow"
import {
  formatMovedItemLabel,
  MOVEMENT_REASON_LABELS,
} from "#/clothing/components/history/movementLabels"
import ClothingItemLink from "#/clothing/components/shared/ClothingItemLink"
import type {
  ClothingMovement,
  MovementFilter,
} from "#/clothing/model/clothingMovements"
import { getClothingMovementsQuery } from "#/clothing/service/clothingMovementsQueries"
import ErrorState from "#/components/base/ErrorState"
import FormattedDate from "#/components/base/FormattedDate"
import ListSkeleton from "#/components/base/ListSkeleton"
import ResponsiveTable from "#/components/base/ResponsiveTable"

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]
const DEFAULT_PAGE_SIZE = 25

const COLUMNS: TableColumn<ClothingMovement>[] = [
  {
    key: "performedAt",
    header: "Zeitpunkt",
    width: pixel(160),
    renderCell: (movement) => (
      <FormattedDate value={movement.performedAt} showTime />
    ),
  },
  {
    key: "item",
    header: "Kleidungsstück",
    width: proportional(2, { minWidth: 180 }),
    renderCell: (movement) => (
      <ClothingItemLink clothingItemId={movement.item.id}>
        {formatMovedItemLabel(movement.item)}
      </ClothingItemLink>
    ),
  },
  {
    key: "from",
    header: "Von",
    width: proportional(2, { minWidth: 140 }),
    renderCell: (movement) => (
      <MovementLocationName location={movement.from} isStacked />
    ),
  },
  {
    key: "to",
    header: "Nach",
    width: proportional(2, { minWidth: 140 }),
    renderCell: (movement) => (
      <MovementLocationName location={movement.to} isStacked />
    ),
  },
  {
    key: "reason",
    header: "Vorgang",
    width: pixel(160),
    renderCell: (movement) => (
      <Badge
        label={MOVEMENT_REASON_LABELS[movement.reason]}
        variant="neutral"
      />
    ),
  },
  {
    key: "performedBy",
    header: "Erfasst von",
    width: proportional(1.5, { minWidth: 110 }),
    renderCell: (movement) => movement.performedBy,
  },
]

interface MovementHistoryTableProps {
  filter?: MovementFilter
  showItem?: boolean
  emptyStateTitle?: string
}

/** The movement log, newest first, loaded page by page from the server. */
export default function MovementHistoryTable({
  filter = {},
  showItem = true,
  emptyStateTitle = "Keine Einträge gefunden.",
}: MovementHistoryTableProps) {
  // The page belongs to a filter; another filter starts on page 1 again.
  const filterKey = hashKey([filter])
  const [pageOfFilter, setPageOfFilter] = useState({ filterKey, page: 1 })
  const page = pageOfFilter.filterKey === filterKey ? pageOfFilter.page : 1
  const setPage = (newPage: number) =>
    setPageOfFilter({ filterKey, page: newPage })
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  const { data, isError } = useQuery(
    getClothingMovementsQuery({ ...filter, page, size: pageSize }),
  )

  const totalItems = data?.totalItems ?? 0
  const lastPage = Math.max(1, Math.ceil(totalItems / pageSize))
  if (data !== undefined && page > lastPage) {
    // Entries can disappear when an item is deleted.
    setPage(lastPage)
  }

  const paginationPlugin = useTablePagination<ClothingMovement>({
    page,
    onPageChange: setPage,
    totalItems,
    pageSize,
    pageSizeOptions: PAGE_SIZE_OPTIONS,
    onPageSizeChange: (newPageSize) => {
      setPageSize(newPageSize)
      setPage(1)
    },
  })

  if (isError) {
    return <ErrorState message="Historie konnte nicht geladen werden." />
  }

  if (data === undefined) {
    return <ListSkeleton label="Historie wird geladen..." />
  }

  return (
    <ResponsiveTable
      rows={data.items}
      columns={COLUMNS.filter((column) => showItem || column.key !== "item")}
      getRowId={(movement) => movement.id}
      renderPhoneRow={(movement) => (
        <MovementPhoneRow movement={movement} showItem={showItem} />
      )}
      plugins={{ pagination: paginationPlugin }}
      emptyStateTitle={emptyStateTitle}
      isWide
      rowIndexStart={(page - 1) * pageSize + 1}
      rowCount={totalItems}
      page={page}
      totalPages={lastPage}
      onPageChange={setPage}
    />
  )
}
