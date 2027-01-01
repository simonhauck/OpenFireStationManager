import { MultiSelector } from "@astryxdesign/core/MultiSelector"
import { Selector } from "@astryxdesign/core/Selector"
import {
  type TableColumn,
  type TableSortState,
  useTableColumnSettings,
  useTableColumnSettingsState,
  useTableSortable,
  useTableSortableState,
} from "@astryxdesign/core/Table"
import { TextInput } from "@astryxdesign/core/TextInput"
import { Search } from "lucide-react"
import { type ReactNode, useMemo, useState } from "react"
import RenderIf from "#/components/base/RenderIf"
import ResponsiveTable from "#/components/base/ResponsiveTable"
import { useClientPagination } from "#/components/base/useClientPagination"
import { useIsPhone } from "#/components/base/useIsPhone"
import { countLabel } from "#/lib/countLabel"

export interface DataColumn<T extends Record<string, unknown>>
  extends Omit<TableColumn<T>, "header" | "sortable" | "resizable"> {
  label: string
  /** Makes the column sortable; compares ascending. */
  compare?: (a: T, b: T) => number
  isAlwaysVisible?: boolean
  isHiddenByDefault?: boolean
  /** For a column of buttons, whose title would say nothing new. */
  isLabelHidden?: boolean
}

interface DataTableProps<T extends Record<string, unknown>> {
  /** All rows that match the search and filters. */
  rows: T[]
  columns: DataColumn<T>[]
  getRowId: (row: T) => number
  /** One list entry on phones; `isShown` follows the column selection. */
  renderPhoneRow: (row: T, isShown: (columnKey: string) => boolean) => ReactNode
  defaultSort: TableSortState
  noun: { singular: string; plural: string }
  emptyStateTitle: string
  search?: {
    label: string
    value: string
    onChange: (value: string) => void
  }
  filter?: ReactNode
  /** Changes with every filter besides the search, to return to page 1. */
  filterKey?: string
}

/** Search, filter, column choice, sorting and paging around a table. */
export default function DataTable<T extends Record<string, unknown>>({
  rows,
  columns,
  getRowId,
  renderPhoneRow,
  defaultSort,
  noun,
  emptyStateTitle,
  search,
  filter,
  filterKey = "",
}: DataTableProps<T>) {
  const isPhone = useIsPhone()
  const [sort, setSort] = useState(defaultSort)
  const [activeColumnKeys, setActiveColumnKeys] = useState(() =>
    columns.filter((c) => !c.isHiddenByDefault).map((c) => c.key),
  )

  const columnSettings = useTableColumnSettingsState({
    columns,
    activeColumnKeys,
    onChangeActiveColumnKeys: (keys) => setActiveColumnKeys([...keys]),
  })
  const columnSettingsPlugin = useTableColumnSettings<T>(
    columnSettings.columnSettingsConfig,
  )

  const comparators = useMemo(
    () =>
      Object.fromEntries(
        columns.flatMap(({ key, compare }) =>
          compare ? [[key, compare]] : [],
        ),
      ),
    [columns],
  )
  const { sortedData, sortConfig } = useTableSortableState<T>({
    data: rows,
    sort,
    onSortChange: setSort,
    allowUnsortedState: false,
    comparators,
  })
  const sortPlugin = useTableSortable<T>(sortConfig)
  const pagination = useClientPagination(
    sortedData,
    `${filterKey}|${search?.value ?? ""}`,
  )

  const tableColumns = columns.map(
    ({ label, compare, isLabelHidden, ...column }): TableColumn<T> => ({
      ...column,
      header: isLabelHidden ? <span className="sr-only">{label}</span> : label,
      sortable: compare !== undefined,
      resizable: false,
    }),
  )

  return (
    <div className="flex flex-col gap-3">
      <RenderIf when={search !== undefined}>
        <TextInput
          label={search?.label ?? "Suchen"}
          isLabelHidden
          placeholder={`${search?.label ?? "Suchen"}...`}
          startIcon={Search}
          value={search?.value ?? ""}
          onChange={(value) => search?.onChange(value)}
          hasClear
          size="lg"
          width="100%"
        />
      </RenderIf>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {filter}
        <div className="flex flex-1 flex-wrap items-center justify-between gap-3">
          <span className="text-secondary tabular-nums" aria-live="polite">
            {countLabel(rows.length, noun.singular, noun.plural)}
          </span>
          <div className="flex flex-wrap gap-2">
            <RenderIf when={isPhone}>
              <SortSelector columns={columns} sort={sort} onChange={setSort} />
            </RenderIf>
            <MultiSelector
              label="Spalten"
              isLabelHidden
              options={columns
                .filter((column) => !column.isLabelHidden)
                .map((column) => ({
                  value: column.key,
                  label: column.label,
                  disabled: column.isAlwaysVisible === true,
                }))}
              value={activeColumnKeys}
              onChange={(keys) =>
                setActiveColumnKeys(
                  columns
                    .filter((c) => c.isAlwaysVisible || keys.includes(c.key))
                    .map((c) => c.key),
                )
              }
              formatValue={() => "Spalten"}
            />
          </div>
        </div>
      </div>

      <ResponsiveTable
        rows={pagination.pageData}
        columns={tableColumns}
        getRowId={getRowId}
        renderPhoneRow={(row) =>
          renderPhoneRow(row, (key) => activeColumnKeys.includes(key))
        }
        plugins={{
          sort: sortPlugin,
          columnSettings: columnSettingsPlugin,
          pagination: pagination.paginationPlugin,
        }}
        emptyStateTitle={emptyStateTitle}
        rowIndexStart={pagination.rowIndexStart}
        rowCount={pagination.rowCount}
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
      />
    </div>
  )
}

interface SortSelectorProps<T extends Record<string, unknown>> {
  columns: DataColumn<T>[]
  sort: TableSortState
  onChange: (sort: TableSortState) => void
}

/** Sorting for phones, where there are no column headers to tap. */
function SortSelector<T extends Record<string, unknown>>({
  columns,
  sort,
  onChange,
}: SortSelectorProps<T>) {
  const options = columns
    .filter((column) => column.compare !== undefined)
    .flatMap(({ key, label }) =>
      (["ascending", "descending"] as const).map((direction) => ({
        value: `${key}:${direction}`,
        label: `${label}, ${direction === "ascending" ? "aufsteigend" : "absteigend"}`,
        state: { sortKey: key, direction },
      })),
    )
  const [current] = sort

  return (
    <Selector
      label="Sortierung"
      isLabelHidden
      options={options.map(({ value, label }) => ({ value, label }))}
      value={current && `${current.sortKey}:${current.direction}`}
      onChange={(value) => {
        const option = options.find((candidate) => candidate.value === value)
        if (option) onChange([option.state])
      }}
    />
  )
}
