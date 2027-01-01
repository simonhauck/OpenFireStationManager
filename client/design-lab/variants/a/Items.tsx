import { AlertDialog } from "@astryxdesign/core/AlertDialog"
import { Button } from "@astryxdesign/core/Button"
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { MoreMenu } from "@astryxdesign/core/MoreMenu"
import { MultiSelector } from "@astryxdesign/core/MultiSelector"
import { Pagination } from "@astryxdesign/core/Pagination"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@astryxdesign/core/SegmentedControl"
import { Selector } from "@astryxdesign/core/Selector"
import {
  pixel,
  proportional,
  Table,
  type TableColumn,
  useTableColumnSettings,
  useTableColumnSettingsState,
} from "@astryxdesign/core/Table"
import { TextInput } from "@astryxdesign/core/TextInput"
import { useToast } from "@astryxdesign/core/Toast"
import { labNavigate } from "@lab/frame/labStore"
import { countLabel } from "@lab/shared/labels"
import {
  type ItemRow,
  type LocationFilter,
  useItemsTable,
} from "@lab/shared/useItemsTable"
import { Pencil, Plus, Search, Trash2 } from "lucide-react"
import { useState } from "react"
import { formatDate } from "#/lib/date"
import { SizeMark } from "./flowParts"
import { LoadError, Loading, Page, PageHead, Sheet, useIsPhone } from "./parts"

type Row = ItemRow & Record<string, unknown>

const COLUMN_OPTIONS = [
  { key: "typeName", label: "Kleidungsstück", isAlwaysVisible: true },
  { key: "size", label: "Größe" },
  { key: "locationName", label: "Standort" },
  { key: "createdAt", label: "Erstellt am" },
  { key: "manufacturerBarcode", label: "Hersteller-Barcode" },
  { key: "id", label: "ID" },
  { key: "actions", label: "Aktionen", isAlwaysVisible: true },
]
const DEFAULT_COLUMNS = [
  "typeName",
  "size",
  "locationName",
  "createdAt",
  "actions",
]
const PHONE_PAGE_SIZE = 25

function RowMenu({ row, onDelete }: { row: ItemRow; onDelete: () => void }) {
  return (
    <MoreMenu
      label={`Aktionen für Kleidungsstück ${row.id}`}
      alignment="end"
      items={[
        {
          label: "Bearbeiten",
          icon: <Pencil className="size-4" />,
          onClick: () =>
            labNavigate(`/clothing-management/items/${row.id}/edit`),
        },
        {
          label: "Löschen",
          icon: <Trash2 className="size-4" />,
          onClick: onDelete,
        },
      ]}
    />
  )
}

function TypeName({ name }: { name: string }) {
  return (
    <span lang="de" className="hyphens-auto font-semibold leading-snug">
      {name}
    </span>
  )
}

export function Items() {
  const table = useItemsTable()
  const isPhone = useIsPhone()
  const showToast = useToast()
  const [deleteId, setDeleteId] = useState<number>()
  const [phonePage, setPhonePage] = useState(1)
  const [activeColumns, setActiveColumns] = useState(DEFAULT_COLUMNS)
  const columnSettings = useTableColumnSettingsState({
    columns: COLUMN_OPTIONS,
    activeColumnKeys: activeColumns,
    onChangeActiveColumnKeys: (keys) => setActiveColumns([...keys]),
  })
  const columnSettingsPlugin = useTableColumnSettings<Row>(
    columnSettings.columnSettingsConfig,
  )
  const isShown = (key: string) => activeColumns.includes(key)

  const columns: TableColumn<Row>[] = [
    {
      key: "typeName",
      header: "Kleidungsstück",
      width: proportional(3, { minWidth: 190 }),
      sortable: true,
      renderCell: (row) => (
        <div className="flex flex-col">
          <TypeName name={row.typeName} />
          <span className="text-secondary text-sm tabular-nums">
            {row.barcode ?? "-"}
          </span>
        </div>
      ),
    },
    {
      key: "size",
      header: "Größe",
      width: pixel(136),
      align: "end",
      sortable: true,
      renderCell: (row) => (
        <span
          className={`whitespace-nowrap font-bold font-heading tabular-nums ${
            row.size.length > 5 ? "text-lg" : "text-2xl"
          }`}
        >
          {row.size}
        </span>
      ),
    },
    {
      key: "locationName",
      header: "Standort",
      width: proportional(2, { minWidth: 140 }),
      sortable: true,
      renderCell: (row) => (
        <div className="flex flex-col">
          <span>{row.locationName ?? "Kein Standort"}</span>
          {row.memberName && (
            <span className="text-secondary text-sm">{row.memberName}</span>
          )}
        </div>
      ),
    },
    {
      key: "createdAt",
      header: "Erstellt am",
      width: pixel(128),
      sortable: true,
      renderCell: (row) => (
        <span className="tabular-nums">{formatDate(row.createdAt) ?? "-"}</span>
      ),
    },
    {
      key: "manufacturerBarcode",
      header: "Hersteller-Barcode",
      width: proportional(2, { minWidth: 140 }),
      renderCell: (row) => (
        <span className="tabular-nums">{row.manufacturerBarcode ?? "-"}</span>
      ),
    },
    {
      key: "id",
      header: "ID",
      width: pixel(72),
      align: "end",
      sortable: true,
      renderCell: (row) => <span className="tabular-nums">{row.id}</span>,
    },
    {
      key: "actions",
      header: <span className="sr-only">Aktionen</span>,
      width: pixel(64),
      align: "end",
      renderCell: (row) => (
        <RowMenu row={row} onDelete={() => setDeleteId(row.id)} />
      ),
    },
  ]

  const locationFilters: { value: LocationFilter; label: string }[] = [
    { value: "ALL", label: "Alle" },
    { value: "POOL", label: "Pool" },
    { value: "WAESCHE", label: "Wäsche" },
    { value: "PERSONAL", label: "Spind" },
    { value: "NONE", label: "Ohne" },
  ]
  if (table.countFor("OTHER") > 0) {
    locationFilters.push({ value: "OTHER", label: "Sonstige" })
  }

  const count = table.sortedRows.length
  const phonePages = Math.max(1, Math.ceil(count / PHONE_PAGE_SIZE))
  const page = Math.min(phonePage, phonePages)
  const phoneRows = table.sortedRows.slice(
    (page - 1) * PHONE_PAGE_SIZE,
    page * PHONE_PAGE_SIZE,
  )

  function filterByLocation(value: string | null) {
    table.setLocationFilter((value ?? "ALL") as LocationFilter)
    setPhonePage(1)
  }

  function resetFilters() {
    table.setSearchTerm("")
    table.setLocationFilter("ALL")
    setPhonePage(1)
  }

  const noMatch = (
    <EmptyState
      title="Keine Kleidungsstücke gefunden."
      actions={<Button label="Filter zurücksetzen" onClick={resetFilters} />}
      isCompact
    />
  )

  return (
    <Page>
      <PageHead
        title="Kleidungsstücke"
        actions={
          <DropdownMenu
            button={{
              label: "Neues Kleidungsstück",
              icon: <Plus className="size-5" />,
              variant: "primary",
              size: "lg",
            }}
            alignment="end"
            items={[
              {
                label: "Einzeln erstellen",
                href: "/clothing-management/items/new",
              },
              {
                label: "Massenimport",
                href: "/clothing-management/items/batch",
              },
            ]}
          />
        }
      />

      {table.isLoading && <Loading />}
      {table.isError && (
        <LoadError message="Kleidungsstücke konnten nicht geladen werden." />
      )}
      {!table.isLoading && !table.isError && table.totalCount === 0 && (
        <EmptyState
          title="Keine Kleidungsstücke vorhanden"
          actions={
            <Button
              label="Kleidungsstück erstellen"
              href="/clothing-management/items/new"
            />
          }
        />
      )}

      {table.totalCount > 0 && (
        <div className="-mt-3 flex flex-col gap-3">
          <TextInput
            label="Suchen"
            isLabelHidden
            placeholder="Suchen..."
            startIcon={Search}
            value={table.searchTerm}
            onChange={(value) => {
              table.setSearchTerm(value)
              setPhonePage(1)
            }}
            hasClear
            size="lg"
            width="100%"
          />
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* PROPOSAL: filter by kind of location */}
            {isPhone ? (
              <Selector
                label="Art des Standorts"
                isLabelHidden
                size="lg"
                width="100%"
                value={table.locationFilter}
                options={locationFilters.map(({ value, label }) => ({
                  value,
                  label: `${value === "ALL" ? "Alle Standorte" : label} (${table.countFor(value)})`,
                }))}
                onChange={filterByLocation}
              />
            ) : (
              <SegmentedControl
                label="Art des Standorts"
                value={table.locationFilter}
                onChange={filterByLocation}
                size="lg"
              >
                {locationFilters.map(({ value, label }) => (
                  <SegmentedControlItem
                    key={value}
                    value={value}
                    label={`${label} ${table.countFor(value)}`}
                  />
                ))}
              </SegmentedControl>
            )}
            <div className="flex items-center justify-between gap-4">
              <span className="text-secondary tabular-nums" aria-live="polite">
                {countLabel(count, "Kleidungsstück", "Kleidungsstücke")}
              </span>
              <MultiSelector
                label="Spalten"
                isLabelHidden
                options={COLUMN_OPTIONS.map((option) => ({
                  value: option.key,
                  label: option.label,
                  disabled: option.isAlwaysVisible === true,
                })).filter((option) => option.value !== "actions")}
                value={activeColumns.filter((key) => key !== "actions")}
                onChange={(keys) =>
                  setActiveColumns(
                    COLUMN_OPTIONS.map((o) => o.key).filter(
                      (key) => key === "actions" || keys.includes(key),
                    ),
                  )
                }
                formatValue={() => "Spalten"}
              />
            </div>
          </div>

          {isPhone ? (
            <>
              {count === 0 ? (
                noMatch
              ) : (
                <Sheet>
                  {phoneRows.map((row) => (
                    <div
                      key={row.id}
                      className="flex items-center gap-3 py-2.5 pr-1 pl-3"
                    >
                      {isShown("size") && <SizeMark size={row.size} />}
                      <div className="flex min-w-0 flex-1 flex-col">
                        <TypeName name={row.typeName} />
                        <span className="text-secondary text-sm tabular-nums">
                          {row.barcode ?? "-"}
                        </span>
                        {isShown("locationName") && (
                          <span className="text-sm">
                            {row.locationName ?? "Kein Standort"}
                            {row.memberName && `, ${row.memberName}`}
                          </span>
                        )}
                        <span className="text-secondary text-sm tabular-nums">
                          {[
                            isShown("createdAt") &&
                              `Erstellt am ${formatDate(row.createdAt) ?? "-"}`,
                            isShown("manufacturerBarcode") &&
                              `Hersteller-Barcode ${row.manufacturerBarcode ?? "-"}`,
                            isShown("id") && `ID ${row.id}`,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </div>
                      <RowMenu row={row} onDelete={() => setDeleteId(row.id)} />
                    </div>
                  ))}
                </Sheet>
              )}
              {phonePages > 1 && (
                <div className="flex justify-center">
                  <Pagination
                    page={page}
                    totalPages={phonePages}
                    onChange={(next) => {
                      setPhonePage(next)
                      window.scrollTo(0, 0)
                    }}
                    variant="compact"
                  />
                </div>
              )}
            </>
          ) : (
            <div className="overflow-hidden rounded-lg border border-border bg-surface px-2 pb-2">
              <Table<Row>
                data={table.pageRows as Row[]}
                columns={columns}
                idKey={(row) => row.id}
                rowIndexStart={table.rowIndexStart}
                rowCount={table.rowCount}
                plugins={{
                  sort: table.plugins.sort as never,
                  columnSettings: columnSettingsPlugin,
                  pagination: table.plugins.pagination as never,
                }}
                hasHover
                emptyState={noMatch}
              />
            </div>
          )}
        </div>
      )}

      <AlertDialog
        isOpen={deleteId !== undefined}
        onOpenChange={(isOpen) => {
          if (!isOpen) setDeleteId(undefined)
        }}
        title="Kleidungsstück löschen"
        description={`Möchtest du das Kleidungsstück mit der ID ${deleteId} wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.`}
        actionLabel="Löschen"
        cancelLabel="Abbrechen"
        actionVariant="destructive"
        onAction={async () => {
          if (deleteId === undefined) return
          try {
            await table.deleteItem(deleteId)
            setDeleteId(undefined)
          } catch {
            showToast({
              body: "Das Kleidungsstück konnte nicht gelöscht werden.",
              type: "error",
              isAutoHide: true,
            })
          }
        }}
      />
    </Page>
  )
}
