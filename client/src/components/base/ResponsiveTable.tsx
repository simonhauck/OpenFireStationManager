import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Pagination } from "@astryxdesign/core/Pagination"
import {
  Table,
  type TableColumn,
  type TablePlugin,
} from "@astryxdesign/core/Table"
import { Fragment, type ReactNode } from "react"
import RenderIf from "#/components/base/RenderIf"
import Sheet, { TableSheet } from "#/components/base/Sheet"
import { useIsBelowDesktop, useIsPhone } from "#/components/base/useIsPhone"

interface ResponsiveTableProps<T extends Record<string, unknown>> {
  /** The rows of the current page. */
  rows: T[]
  columns: TableColumn<T>[]
  getRowId: (row: T) => number
  renderPhoneRow: (row: T) => ReactNode
  plugins: Record<string, TablePlugin<T>>
  emptyStateTitle: string
  /** The columns don't fit an upright tablet either, so it gets the list too. */
  isWide?: boolean
  rowIndexStart: number
  rowCount: number
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}

/** A table that turns into a list on phones instead of scrolling sideways. */
export default function ResponsiveTable<T extends Record<string, unknown>>({
  rows,
  columns,
  getRowId,
  renderPhoneRow,
  plugins,
  emptyStateTitle,
  isWide = false,
  rowIndexStart,
  rowCount,
  page,
  totalPages,
  onPageChange,
}: ResponsiveTableProps<T>) {
  const isPhone = useIsPhone()
  const isBelowDesktop = useIsBelowDesktop()
  const isList = isWide ? isBelowDesktop : isPhone
  const emptyState = <EmptyState title={emptyStateTitle} isCompact />

  if (!isList) {
    return (
      <TableSheet>
        <Table<T>
          data={rows}
          columns={columns}
          idKey={getRowId}
          rowIndexStart={rowIndexStart}
          rowCount={rowCount}
          plugins={plugins}
          hasHover
          emptyState={emptyState}
        />
      </TableSheet>
    )
  }

  if (rows.length === 0) return emptyState

  return (
    <>
      <Sheet>
        {rows.map((row) => (
          <Fragment key={getRowId(row)}>{renderPhoneRow(row)}</Fragment>
        ))}
      </Sheet>
      <RenderIf when={totalPages > 1}>
        <div className="flex justify-center">
          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={(newPage) => {
              onPageChange(newPage)
              window.scrollTo(0, 0)
            }}
            variant="compact"
          />
        </div>
      </RenderIf>
    </>
  )
}
