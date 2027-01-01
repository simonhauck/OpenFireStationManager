import {
  pixel,
  proportional,
  type TableSortState,
} from "@astryxdesign/core/Table"
import { useMemo, useState } from "react"
import DeleteClothingItemDialog from "#/clothing/components/items/shared/DeleteClothingItemDialog"
import { displayBarcode } from "#/clothing/components/shared/barcodeDisplay"
import ClothingItemLink from "#/clothing/components/shared/ClothingItemLink"
import LocationName from "#/clothing/components/shared/LocationName"
import SizeMark from "#/clothing/components/shared/SizeMark"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import { compareSizes } from "#/clothing/stock/compareSizes"
import DataTable, { type DataColumn } from "#/components/base/DataTable"
import FormattedDate from "#/components/base/FormattedDate"
import PhoneRow from "#/components/base/PhoneRow"
import RenderIf from "#/components/base/RenderIf"
import RowMenu from "#/components/base/RowMenu"
import { formatDate } from "#/lib/date"
import { matchesSearch } from "#/lib/searchTerms"
import { cn } from "#/lib/utils"
import MemberName from "#/members/components/shared/MemberName"
import { useMemberNameLookup } from "#/members/service/memberQueries"
import LocationKindFilterControl from "./LocationKindFilterControl"
import { type LocationKindFilter, matchesLocationKind } from "./locationKind"

export type ClothingItemColumnKey =
  | "type"
  | "size"
  | "location"
  | "createdAt"
  | "manufacturerBarcode"
  | "id"
  | "actions"

interface ClothingItemsTableProps {
  items: ResolvedClothingItem[]
  columnKeys?: ReadonlyArray<ClothingItemColumnKey>
  hasLocationFilter?: boolean
  searchLabel?: string
  emptyStateTitle?: string
  defaultSort?: TableSortState
}

type ClothingItemRow = ResolvedClothingItem & {
  memberName?: string
}

const COLUMNS: DataColumn<ClothingItemRow>[] = [
  {
    key: "type",
    label: "Kleidungsstück",
    width: proportional(3, { minWidth: 190 }),
    isAlwaysVisible: true,
    compare: (a, b) =>
      a.clothingType.name.localeCompare(b.clothingType.name, "de") ||
      compareSizes(a.clothingItem.size, b.clothingItem.size),
    renderCell: (item) => (
      <div className="flex flex-col">
        <ItemName item={item} />
        <span className="text-secondary text-sm tabular-nums">
          {item.clothingItem.barcode ?? "Ohne Barcode"}
        </span>
      </div>
    ),
  },
  {
    key: "size",
    label: "Größe",
    width: pixel(136),
    align: "end",
    compare: (a, b) => compareSizes(a.clothingItem.size, b.clothingItem.size),
    renderCell: ({ clothingItem: { size } }) => (
      <span
        className={cn(
          "font-heading font-bold tabular-nums",
          size.length > 5
            ? "block text-lg leading-tight whitespace-normal"
            : "text-2xl whitespace-nowrap",
        )}
      >
        {size}
      </span>
    ),
  },
  {
    key: "location",
    label: "Standort",
    width: proportional(2, { minWidth: 140 }),
    compare: (a, b) =>
      (a.location?.name ?? "").localeCompare(b.location?.name ?? "", "de", {
        numeric: true,
      }),
    renderCell: (item) => <ItemLocation item={item} />,
  },
  {
    key: "createdAt",
    label: "Erstellt am",
    width: pixel(140),
    compare: (a, b) =>
      a.clothingItem.metaData.createdAt.localeCompare(
        b.clothingItem.metaData.createdAt,
      ),
    renderCell: (item) => (
      <FormattedDate value={item.clothingItem.metaData.createdAt} />
    ),
  },
  {
    key: "manufacturerBarcode",
    label: "Hersteller-Barcode",
    width: proportional(2, { minWidth: 150 }),
    isHiddenByDefault: true,
    compare: (a, b) =>
      (a.clothingItem.manufacturerBarcode ?? "").localeCompare(
        b.clothingItem.manufacturerBarcode ?? "",
      ),
    renderCell: (item) => item.clothingItem.manufacturerBarcode ?? "–",
  },
  {
    key: "id",
    label: "ID",
    width: pixel(88),
    align: "end",
    isHiddenByDefault: true,
    compare: (a, b) => a.clothingItem.id - b.clothingItem.id,
    renderCell: (item) => (
      <span className="tabular-nums">{item.clothingItem.id}</span>
    ),
  },
  {
    key: "actions",
    label: "Aktionen",
    width: pixel(72),
    align: "end",
    isAlwaysVisible: true,
    isLabelHidden: true,
    renderCell: (item) => <ClothingItemActions item={item} />,
  },
]

const ALL_COLUMN_KEYS = COLUMNS.map(
  (column) => column.key as ClothingItemColumnKey,
)

const DEFAULT_SORT: TableSortState = [
  { sortKey: "id", direction: "descending" },
]

export default function ClothingItemsTable({
  items,
  columnKeys = ALL_COLUMN_KEYS,
  hasLocationFilter = false,
  searchLabel = "Suchen",
  emptyStateTitle = "Keine Kleidungsstücke gefunden.",
  defaultSort = DEFAULT_SORT,
}: ClothingItemsTableProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [locationKind, setLocationKind] = useState<LocationKindFilter>("ALL")
  const lookupMemberName = useMemberNameLookup()

  const columns = useMemo(
    () =>
      COLUMNS.filter((column) =>
        columnKeys.includes(column.key as ClothingItemColumnKey),
      ),
    [columnKeys],
  )
  const foundItems = useMemo<ClothingItemRow[]>(
    () =>
      items
        .map((item) => ({
          ...item,
          memberName: lookupMemberName(item.location?.memberId),
        }))
        .filter((item) => matchesSearch(searchTerm, searchableTexts(item))),
    [items, lookupMemberName, searchTerm],
  )
  const rows = useMemo(
    () => foundItems.filter((item) => matchesLocationKind(item, locationKind)),
    [foundItems, locationKind],
  )

  return (
    <DataTable
      rows={rows}
      columns={columns}
      getRowId={(item) => item.clothingItem.id}
      renderPhoneRow={(item, isShown) => (
        <ClothingItemPhoneRow item={item} isShown={isShown} />
      )}
      defaultSort={defaultSort}
      noun={{ singular: "Kleidungsstück", plural: "Kleidungsstücke" }}
      emptyStateTitle={emptyStateTitle}
      search={{
        label: searchLabel,
        value: searchTerm,
        onChange: setSearchTerm,
      }}
      filter={
        <RenderIf when={hasLocationFilter}>
          <LocationKindFilterControl
            items={foundItems}
            value={locationKind}
            onChange={setLocationKind}
          />
        </RenderIf>
      }
      filterKey={locationKind}
    />
  )
}

function searchableTexts(item: ClothingItemRow) {
  return [
    String(item.clothingItem.id),
    item.clothingItem.barcode ?? "-",
    item.clothingItem.manufacturerBarcode ?? "-",
    item.clothingType.name,
    item.clothingItem.size,
    item.location?.name ?? "-",
    item.memberName,
    formatDate(item.clothingItem.metaData.createdAt) ?? "-",
  ]
}

interface ClothingItemPhoneRowProps {
  item: ClothingItemRow
  isShown: (columnKey: ClothingItemColumnKey) => boolean
}

function ClothingItemPhoneRow({ item, isShown }: ClothingItemPhoneRowProps) {
  const { clothingItem } = item

  return (
    <PhoneRow
      leading={isShown("size") && <SizeMark size={clothingItem.size} />}
      title={<ItemName item={item} />}
      details={[
        displayBarcode(clothingItem) ?? "Ohne Barcode",
        isShown("location") && <ItemLocation item={item} />,
        isShown("createdAt") && (
          <>
            Erstellt am{" "}
            <FormattedDate value={clothingItem.metaData.createdAt} />
          </>
        ),
        isShown("manufacturerBarcode") &&
          `Hersteller-Barcode ${clothingItem.manufacturerBarcode ?? "–"}`,
        isShown("id") && `ID ${clothingItem.id}`,
      ]}
      trailing={isShown("actions") && <ClothingItemActions item={item} />}
    />
  )
}

function ItemName({ item }: { item: ClothingItemRow }) {
  return (
    <span className="leading-snug font-semibold hyphens-auto">
      <ClothingItemLink clothingItemId={item.clothingItem.id}>
        {item.clothingType.name}
      </ClothingItemLink>
    </span>
  )
}

function ItemLocation({ item }: { item: ClothingItemRow }) {
  if (!item.location) {
    return <span className="text-secondary">Kein Standort</span>
  }

  return (
    <span className="flex flex-col">
      <LocationName locationId={item.location.id} name={item.location.name} />
      <RenderIf when={item.memberName !== undefined}>
        <span className="text-sm">
          <MemberName
            memberId={item.location.memberId}
            name={item.memberName}
          />
        </span>
      </RenderIf>
    </span>
  )
}

function ClothingItemActions({ item }: { item: ClothingItemRow }) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const itemId = item.clothingItem.id

  return (
    <>
      <RowMenu
        subject={`Kleidungsstück ${itemId}`}
        editHref={`/clothing-management/items/${itemId}/edit`}
        onDelete={() => setIsDeleteDialogOpen(true)}
      />
      <DeleteClothingItemDialog
        itemId={itemId}
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      />
    </>
  )
}
