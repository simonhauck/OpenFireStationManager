import { AlertDialog } from "@astryxdesign/core/AlertDialog"
import { BottomSheet } from "@astryxdesign/core/BottomSheet"
import { Button } from "@astryxdesign/core/Button"
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { IconButton } from "@astryxdesign/core/IconButton"
import { MoreMenu } from "@astryxdesign/core/MoreMenu"
import { MultiSelector } from "@astryxdesign/core/MultiSelector"
import { Selector } from "@astryxdesign/core/Selector"
import {
  pixel,
  proportional,
  Table,
  type TableColumn,
} from "@astryxdesign/core/Table"
import { TextInput } from "@astryxdesign/core/TextInput"
import { labNavigate } from "@lab/frame/labStore"
import { countLabel } from "@lab/shared/labels"
import {
  type ItemRow,
  type LocationFilter,
  useItemsTable,
} from "@lab/shared/useItemsTable"
import { useStock } from "@lab/shared/useStock"
import { Plus, Search, X } from "lucide-react"
import { type ComponentProps, type ReactNode, useState } from "react"
import { formatDate } from "#/lib/date"
import { hyphenate } from "./matrix"
import { LoadError, Loading, PageHeader, useLayout } from "./parts"

const COLUMN_LABELS = {
  id: "ID",
  barcode: "Barcode",
  manufacturerBarcode: "Hersteller-Barcode",
  typeName: "Typ",
  size: "Größe",
  locationName: "Standort",
  memberName: "Mitglied",
  createdAt: "Erstellt am",
  actions: "Aktionen",
}
type ColumnKey = keyof typeof COLUMN_LABELS
const COLUMN_KEYS = Object.keys(COLUMN_LABELS) as ColumnKey[]

const KINDS: [LocationFilter, string][] = [
  ["ALL", "Alle Orte"],
  ["POOL", "Pool"],
  ["WAESCHE", "Wäsche"],
  ["PERSONAL", "Spind"],
  ["OTHER", "Sonstige"],
  ["NONE", "Ohne Standort"],
]

const editPath = (id: number) => `/clothing-management/items/${id}/edit`

function Truncated({ value, mono }: { value?: string; mono?: boolean }) {
  return (
    <span
      className={`block truncate ${mono ? "font-mono text-xs" : ""} ${value ? "" : "text-(--color-text-secondary)"}`}
      title={value}
    >
      {value ?? "-"}
    </span>
  )
}

/** The table's scroll box: fills the screen so the header can stick. */
function ScrollBox({
  children,
  htmlProps,
  beforeTable,
  afterTable,
}: {
  children: ReactNode
  htmlProps?: ComponentProps<"div">
  beforeTable?: ReactNode
  afterTable?: ReactNode
}) {
  return (
    <div
      {...htmlProps}
      className="min-h-0 flex-1 overflow-auto [&_thead_th]:sticky [&_thead_th]:top-0 [&_thead_th]:z-2"
    >
      {beforeTable}
      {children}
      {afterTable}
    </div>
  )
}

function CreateMenu() {
  return (
    <DropdownMenu
      alignment="end"
      button={{
        label: "Neues Kleidungsstück",
        icon: <Plus className="size-4" />,
        variant: "primary",
      }}
      items={[
        {
          label: "Einzeln erstellen",
          onClick: () => labNavigate("/clothing-management/items/new"),
        },
        {
          label: "Massenimport",
          onClick: () => labNavigate("/clothing-management/items/batch"),
        },
      ]}
    />
  )
}

export function Items() {
  const table = useItemsTable()
  const { byType } = useStock()
  const layout = useLayout()
  const isPhone = layout === "phone"
  const [activeColumns, setActiveColumns] = useState<string[]>(COLUMN_KEYS)
  const [openId, setOpenId] = useState<number>()
  const [deleteId, setDeleteId] = useState<number>()
  const open = table.sortedRows.find((row) => row.id === openId)

  const typeLink = (row: ItemRow) => (
    <button
      type="button"
      onClick={() => setOpenId(row.id)}
      title={row.typeName}
      aria-expanded={row.id === openId}
      className={`block w-full cursor-pointer text-left text-(--color-text-accent) underline-offset-2 hover:underline ${isPhone ? "line-clamp-2 min-h-11 leading-tight whitespace-normal" : "truncate pointer-coarse:min-h-10"}`}
    >
      {isPhone ? hyphenate(row.typeName) : row.typeName}
    </button>
  )

  const definitions: Record<ColumnKey, Omit<TableColumn<ItemRow>, "key">> = {
    id: {
      width: pixel(64),
      align: "end",
      renderCell: (row) => <span className="tabular-nums">{row.id}</span>,
    },
    barcode: {
      width: pixel(112),
      renderCell: (row) => <Truncated value={row.barcode} mono />,
    },
    manufacturerBarcode: {
      width: pixel(150),
      renderCell: (row) => <Truncated value={row.manufacturerBarcode} mono />,
    },
    typeName: {
      width: proportional(1.3, { minWidth: isPhone ? 130 : 160 }),
      renderCell: typeLink,
    },
    size: {
      width: pixel(isPhone ? 92 : 82),
      renderCell: (row) => (
        <span
          className="block truncate font-medium tabular-nums"
          title={row.size}
        >
          {row.size === "Einheitsgröße" ? "Einh." : row.size}
        </span>
      ),
    },
    locationName: {
      width: proportional(1.3, { minWidth: isPhone ? 110 : 130 }),
      renderCell: (row) => <Truncated value={row.locationName} />,
    },
    memberName: {
      width: proportional(1, { minWidth: 130 }),
      renderCell: (row) => <Truncated value={row.memberName} />,
    },
    createdAt: {
      width: pixel(116),
      renderCell: (row) => (
        <span className="tabular-nums">{formatDate(row.createdAt) ?? "-"}</span>
      ),
    },
    actions: {
      width: pixel(56),
      align: "end",
      renderCell: (row) => (
        <MoreMenu
          label={`Aktionen für Kleidungsstück ${row.id}`}
          size="sm"
          alignment="end"
          items={[
            {
              label: "Bearbeiten",
              onClick: () => labNavigate(editPath(row.id)),
            },
            { label: "Löschen", onClick: () => setDeleteId(row.id) },
          ]}
        />
      ),
    },
  }

  const visible: ColumnKey[] = isPhone
    ? ["typeName", "size", "locationName"]
    : COLUMN_KEYS.filter((key) => activeColumns.includes(key))
  const columns: TableColumn<ItemRow>[] = visible.map((key) => ({
    key,
    header:
      key === "actions" ? (
        <span className="sr-only">{COLUMN_LABELS[key]}</span>
      ) : (
        COLUMN_LABELS[key]
      ),
    // The shared hook has no comparator for the manufacturer barcode.
    sortable: key !== "actions" && key !== "manufacturerBarcode",
    ...definitions[key],
  }))

  const isFiltered = table.sortedRows.length !== table.totalCount
  const isEmpty = !table.isLoading && table.totalCount === 0

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageHeader
        title="Kleidungsstücke"
        meta={
          table.isLoading
            ? undefined
            : isFiltered
              ? `${table.sortedRows.length} von ${table.totalCount}`
              : countLabel(table.totalCount, "Stück", "Stücke")
        }
        actions={isPhone ? <CreateMenu /> : undefined}
      />
      {table.isLoading ? (
        <Loading />
      ) : table.isError ? (
        <LoadError message="Kleidungsstücke konnten nicht geladen werden." />
      ) : isEmpty ? (
        <div className="p-8">
          <EmptyState
            title="Noch keine Kleidungsstücke"
            description="Lege einzelne Stücke an oder importiere mehrere auf einmal."
            actions={<CreateMenu />}
          />
        </div>
      ) : (
        <div className="flex min-h-0 flex-1">
          <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-(--color-background-surface) pb-2">
            <div className="flex flex-wrap items-center gap-2 border-b border-border p-2 md:px-4">
              <div className="min-w-60 flex-1">
                <TextInput
                  label="Suchen"
                  isLabelHidden
                  placeholder="Suchen..."
                  startIcon={<Search className="size-4" />}
                  value={table.searchTerm}
                  onChange={table.setSearchTerm}
                  hasClear
                  width="100%"
                />
              </div>
              <div className="grid w-full grid-cols-2 gap-2 md:contents">
                {/* PROPOSAL: filter by type */}
                <Selector
                  label="Typ"
                  isLabelHidden
                  width={isPhone ? "100%" : 190}
                  value={String(table.typeFilter ?? "all")}
                  onChange={(value) =>
                    table.setTypeFilter(
                      value === "all" ? undefined : Number(value),
                    )
                  }
                  options={[
                    { value: "all", label: "Alle Typen" },
                    ...byType.map((type) => ({
                      value: String(type.typeId),
                      label: type.typeName,
                    })),
                  ]}
                />
                {/* PROPOSAL: filter by kind of location */}
                <Selector
                  label="Art des Standorts"
                  isLabelHidden
                  width={isPhone ? "100%" : 200}
                  value={table.locationFilter}
                  onChange={(value) =>
                    table.setLocationFilter(value as LocationFilter)
                  }
                  options={KINDS.map(([value, label]) => ({
                    value,
                    label: `${label} (${table.countFor(value)})`,
                  }))}
                />
              </div>
              {!isPhone && (
                <>
                  <MultiSelector
                    label="Spalten"
                    isLabelHidden
                    width={130}
                    options={COLUMN_KEYS.map((key) => ({
                      value: key,
                      label: COLUMN_LABELS[key],
                      disabled: key === "typeName" || key === "actions",
                    }))}
                    value={activeColumns}
                    onChange={setActiveColumns}
                    formatValue={(items) => `${items.length} Spalten`}
                  />
                  <CreateMenu />
                </>
              )}
            </div>
            <Table<ItemRow>
              data={table.pageRows}
              columns={columns}
              idKey={(row) => row.id}
              rowIndexStart={table.rowIndexStart}
              rowCount={table.rowCount}
              plugins={table.plugins}
              density="compact"
              textOverflow="truncate"
              hasHover
              scrollWrapper={ScrollBox}
              emptyState={
                <EmptyState title="Keine Kleidungsstücke gefunden." isCompact />
              }
            />
          </div>
          {open && layout === "desktop" && (
            <aside className="w-72 shrink-0 overflow-y-auto border-l border-border bg-(--color-background-surface)">
              <Detail
                row={open}
                onClose={() => setOpenId(undefined)}
                onDelete={() => setDeleteId(open.id)}
              />
            </aside>
          )}
        </div>
      )}
      {open && layout !== "desktop" && (
        <BottomSheet
          isOpen
          onOpenChange={() => setOpenId(undefined)}
          label={`Kleidungsstück ${open.id}`}
          height="hug"
        >
          <Detail
            row={open}
            onClose={() => setOpenId(undefined)}
            onDelete={() => setDeleteId(open.id)}
          />
        </BottomSheet>
      )}
      <AlertDialog
        isOpen={deleteId !== undefined}
        onOpenChange={() => setDeleteId(undefined)}
        title="Kleidungsstück löschen"
        description={`Möchten Sie das Kleidungsstück mit der ID ${deleteId} wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.`}
        actionLabel="Löschen"
        cancelLabel="Abbrechen"
        actionVariant="destructive"
        onAction={() => {
          if (deleteId === undefined) return
          void table.deleteItem(deleteId).then(() => {
            setDeleteId(undefined)
            setOpenId(undefined)
          })
        }}
      />
    </div>
  )
}

/** PROPOSAL: all fields of one garment next to the table. */
function Detail({
  row,
  onClose,
  onDelete,
}: {
  row: ItemRow
  onClose: () => void
  onDelete: () => void
}) {
  const fields: [string, string | undefined, boolean?][] = [
    ["ID", String(row.id)],
    ["Größe", row.size],
    ["Barcode", row.barcode, true],
    ["Hersteller-Barcode", row.manufacturerBarcode, true],
    ["Standort", row.locationName],
    ["Mitglied", row.memberName],
    ["Erstellt am", formatDate(row.createdAt) ?? undefined],
  ]
  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-start gap-2">
        <h2 lang="de" className="min-w-0 flex-1 text-base font-semibold">
          {hyphenate(row.typeName)}
        </h2>
        <IconButton
          label="Schließen"
          variant="ghost"
          size="sm"
          icon={<X className="size-4" />}
          onClick={onClose}
        />
      </div>
      <dl className="divide-y divide-border border-y border-border">
        {fields.map(([label, value, isMono]) => (
          <div key={label} className="flex justify-between gap-3 py-1.5">
            <dt className="shrink-0 text-sm text-(--color-text-secondary)">
              {label}
            </dt>
            <dd
              className={`min-w-0 text-right wrap-break-word tabular-nums ${isMono ? "font-mono text-xs" : "text-sm"}`}
            >
              {value ?? "-"}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex gap-2">
        <Button label="Bearbeiten" href={editPath(row.id)} />
        <Button label="Löschen" variant="ghost" onClick={onDelete} />
      </div>
    </div>
  )
}
