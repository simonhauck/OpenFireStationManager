import { AlertDialog } from "@astryxdesign/core/AlertDialog"
import { Banner } from "@astryxdesign/core/Banner"
import { BreadcrumbItem, Breadcrumbs } from "@astryxdesign/core/Breadcrumbs"
import { Button } from "@astryxdesign/core/Button"
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { useMediaQuery } from "@astryxdesign/core/hooks"
import { MoreMenu } from "@astryxdesign/core/MoreMenu"
import { MultiSelector } from "@astryxdesign/core/MultiSelector"
import { Skeleton } from "@astryxdesign/core/Skeleton"
import {
  pixel,
  proportional,
  Table,
  type TableColumn,
} from "@astryxdesign/core/Table"
import { Text } from "@astryxdesign/core/Text"
import { TextInput } from "@astryxdesign/core/TextInput"
import { labNavigate } from "@lab/frame/labStore"
import { countLabel } from "@lab/shared/labels"
import { type ItemRow, useItemsTable } from "@lab/shared/useItemsTable"
import { Empty, Page, PageTitle } from "@lab/variants/c/parts"
import { Plus, Search } from "lucide-react"
import { type ReactNode, useState } from "react"
import { formatDate } from "#/lib/date"

const COLUMNS = [
  { value: "typeName", label: "Typ", disabled: true },
  { value: "size", label: "Größe" },
  { value: "barcode", label: "Barcode" },
  { value: "locationName", label: "Standort" },
  { value: "createdAt", label: "Erstellt am" },
  { value: "memberName", label: "Mitglied" },
  { value: "manufacturerBarcode", label: "Hersteller-Barcode" },
  { value: "id", label: "ID" },
]
const DEFAULT_COLUMNS = [
  "typeName",
  "size",
  "barcode",
  "locationName",
  "createdAt",
]

function Secondary({ children }: { children: ReactNode }) {
  return (
    <Text
      as="p"
      display="block"
      type="supporting"
      hasTabularNumbers
      textWrap="pretty"
    >
      {children}
    </Text>
  )
}

export function Items() {
  const table = useItemsTable()
  const isPhone = useMediaQuery("(max-width: 767px)")
  // Tablet: the barcode moves under the type name.
  const isNarrow = useMediaQuery("(max-width: 1023px)")
  const [active, setActive] = useState(DEFAULT_COLUMNS)
  const [deleteId, setDeleteId] = useState<number>()
  const has = (key: string) => active.includes(key)

  const location = (row: ItemRow) => (
    <>
      <Text
        as="p"
        display="block"
        color={row.locationName ? "primary" : "secondary"}
      >
        {row.locationName ?? "Kein Standort"}
      </Text>
      {!has("memberName") && row.memberName && (
        <Secondary>{row.memberName}</Secondary>
      )}
    </>
  )

  const actions: TableColumn<ItemRow> = {
    key: "actions",
    header: <span className="sr-only">Aktionen</span>,
    width: pixel(isPhone ? 64 : 72),
    align: "end",
    renderCell: (row) => (
      <MoreMenu
        label={`Aktionen für Kleidungsstück ${row.id}`}
        items={[
          {
            label: "Bearbeiten",
            onClick: () =>
              labNavigate(`/clothing-management/items/${row.id}/edit`),
          },
          { label: "Löschen", onClick: () => setDeleteId(row.id) },
        ]}
      />
    ),
  }

  const all: TableColumn<ItemRow>[] = [
    {
      key: "typeName",
      header: "Typ",
      width: proportional(2.2, { minWidth: 150 }),
      sortable: true,
      renderCell: (row) => (
        <>
          <Text as="p" display="block" weight="medium" textWrap="pretty">
            {row.typeName}
            {!has("size") && (
              <span className="whitespace-nowrap tabular-nums">
                {" "}
                · {row.size}
              </span>
            )}
          </Text>
          {isNarrow && has("barcode") && (
            <Secondary>{row.barcode ?? "-"}</Secondary>
          )}
        </>
      ),
    },
    {
      key: "size",
      header: "Größe",
      width: pixel(104),
      sortable: true,
      renderCell: (row) => (
        <Text weight="medium" size="lg" hasTabularNumbers>
          {row.size === "Einheitsgröße" ? "Einh." : row.size}
        </Text>
      ),
    },
    {
      key: "barcode",
      header: "Barcode",
      width: proportional(1, { minWidth: 104 }),
      sortable: true,
      renderCell: (row) => <Text hasTabularNumbers>{row.barcode ?? "-"}</Text>,
    },
    {
      key: "manufacturerBarcode",
      header: "Hersteller-Barcode",
      width: proportional(1.2),
      renderCell: (row) => (
        <Text hasTabularNumbers wordBreak="break-all">
          {row.manufacturerBarcode ?? "-"}
        </Text>
      ),
    },
    {
      key: "locationName",
      header: "Standort",
      width: proportional(2, { minWidth: 130 }),
      sortable: true,
      renderCell: location,
    },
    {
      key: "memberName",
      header: "Mitglied",
      width: proportional(1.5),
      sortable: true,
      renderCell: (row) => <Text>{row.memberName ?? "-"}</Text>,
    },
    {
      key: "createdAt",
      header: "Erstellt am",
      width: pixel(128),
      sortable: true,
      renderCell: (row) => (
        <Text hasTabularNumbers>{formatDate(row.createdAt)}</Text>
      ),
    },
    {
      key: "id",
      header: "ID",
      width: pixel(80),
      sortable: true,
      renderCell: (row) => <Text hasTabularNumbers>{row.id}</Text>,
    },
  ]

  // Phone: one two-line row; the chosen columns decide which lines it has.
  const phoneRow: TableColumn<ItemRow> = {
    key: "typeName",
    header: "Kleidungsstück",
    width: proportional(1),
    sortable: true,
    renderCell: (row) => (
      <div className="w-full py-1">
        <div className="flex w-full items-baseline justify-between gap-4">
          <Text weight="medium" textWrap="pretty">
            {row.typeName}
          </Text>
          <Text
            weight="medium"
            size="lg"
            hasTabularNumbers
            className="shrink-0 whitespace-nowrap"
          >
            {row.size === "Einheitsgröße" ? "Einh." : row.size}
          </Text>
        </div>
        {has("locationName") && (
          <Secondary>
            {[row.locationName ?? "Kein Standort", row.memberName]
              .filter(Boolean)
              .join(" · ")}
          </Secondary>
        )}
        <Secondary>
          {[
            has("barcode") && (row.barcode ?? "-"),
            has("manufacturerBarcode") && row.manufacturerBarcode,
            has("createdAt") && formatDate(row.createdAt),
            has("id") && `ID ${row.id}`,
          ]
            .filter(Boolean)
            .join(" · ")}
        </Secondary>
      </div>
    ),
  }

  const columns = isPhone
    ? [phoneRow, actions]
    : [
        ...all.filter(
          (column) =>
            has(column.key) && !(isNarrow && column.key === "barcode"),
        ),
        actions,
      ]

  const create = (
    <DropdownMenu
      alignment="end"
      button={{
        label: "Neues Kleidungsstück",
        icon: <Plus className="size-4" aria-hidden="true" />,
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

  return (
    <Page isWide>
      <div className="mb-3">
        <Breadcrumbs variant="supporting">
          <BreadcrumbItem href="/clothing-management">
            Klamotten Management
          </BreadcrumbItem>
          <BreadcrumbItem isCurrent>Kleidungsstücke</BreadcrumbItem>
        </Breadcrumbs>
      </div>
      <PageTitle title="Kleidungsstücke" end={create} />

      {table.isError && (
        <div className="mt-8">
          <Banner
            status="error"
            title="Kleidungsstücke konnten nicht geladen werden."
          />
        </div>
      )}
      {table.isLoading && (
        <div className="mt-8 flex flex-col gap-3">
          <Skeleton width="100%" height={52} />
          <Skeleton width="100%" height={320} />
        </div>
      )}
      {!table.isLoading && !table.isError && table.totalCount === 0 && (
        <div className="mt-8">
          <Empty
            title="Keine Kleidungsstücke vorhanden."
            description="Lege das erste Kleidungsstück an oder importiere mehrere auf einmal."
            action={
              <Button
                label="Massenimport"
                href="/clothing-management/items/batch"
              />
            }
          />
        </div>
      )}

      {table.totalCount > 0 && (
        <>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <TextInput
                label="Suchen"
                isLabelHidden
                placeholder="Suchen..."
                startIcon={<Search className="size-4" aria-hidden="true" />}
                value={table.searchTerm}
                onChange={table.setSearchTerm}
                hasClear
                size="lg"
                width="100%"
              />
            </div>
            <MultiSelector
              label="Spalten"
              isLabelHidden
              options={COLUMNS}
              value={active}
              onChange={setActive}
              formatValue={(items) => `${items.length} Spalten`}
              size="lg"
            />
          </div>
          <div className="mt-6 mb-2">
            <Text color="secondary" hasTabularNumbers>
              {countLabel(
                table.sortedRows.length,
                "Kleidungsstück",
                "Kleidungsstücke",
              )}
            </Text>
          </div>
          <div className="[&_td:first-child]:!pl-0 [&_td:last-child]:!pr-0 [&_th:first-child]:!pl-0 [&_th:last-child]:!pr-0">
            <Table
              data={table.pageRows}
              columns={columns}
              idKey={(row) => row.id}
              density="spacious"
              textOverflow="wrap"
              rowIndexStart={table.rowIndexStart}
              rowCount={table.rowCount}
              plugins={table.plugins}
              emptyState={
                <EmptyState title="Keine Kleidungsstücke gefunden." isCompact />
              }
            />
          </div>
        </>
      )}

      <AlertDialog
        isOpen={deleteId !== undefined}
        onOpenChange={(open) => {
          if (!open) setDeleteId(undefined)
        }}
        title="Kleidungsstück löschen"
        description={`Möchten Sie das Kleidungsstück mit der ID ${deleteId} wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.`}
        actionLabel="Löschen"
        cancelLabel="Abbrechen"
        actionVariant="destructive"
        onAction={() => {
          if (deleteId === undefined) return
          void table.deleteItem(deleteId).then(() => setDeleteId(undefined))
        }}
      />
    </Page>
  )
}
