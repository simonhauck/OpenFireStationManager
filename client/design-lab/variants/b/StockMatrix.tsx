import {
  pixel,
  proportional,
  Table,
  type TableColumn,
  useTableStickyColumns,
} from "@astryxdesign/core/Table"
import { compareSizes, stockLevel } from "@lab/shared/labels"
import type { TypeStock } from "@lab/shared/useStock"
import { hyphenate, type SizeFamily, sizeFamilies } from "./matrix"
import { useLayout } from "./parts"

type Row = TypeStock & Record<string, unknown>

const TINT = {
  none: "bg-(--color-error-muted) text-(--color-text-secondary)",
  low: "bg-(--color-warning-muted) font-medium",
  ok: "",
}

function Count({ count, isTinted }: { count: number; isTinted: boolean }) {
  const tone = isTinted
    ? TINT[stockLevel(count)]
    : count === 0
      ? "text-(--color-text-secondary)"
      : ""
  return (
    <span
      className={`flex h-6 items-center justify-center rounded-sm tabular-nums ${tone}`}
    >
      {count}
    </span>
  )
}

function sizeWidth(size: string) {
  if (size === "Einheitsgröße") return 50
  if (!size.includes("/")) return 42
  return size.length > 4 ? 66 : 50
}

function FamilyTable({
  family,
  isTinted,
}: {
  family: SizeFamily
  isTinted: boolean
}) {
  const isPhone = useLayout() === "phone"
  const sticky = useTableStickyColumns<Row>({ startKeys: ["type"] })
  const columns: TableColumn<Row>[] = [
    {
      key: "type",
      header: family.name,
      width: pixel(isPhone ? 140 : 224),
      renderCell: (row) => (
        <span
          className="line-clamp-3 leading-tight whitespace-normal"
          title={row.typeName}
        >
          {hyphenate(row.typeName)}
        </span>
      ),
    },
    // Next to the name: aligned across families, no gap to read across.
    {
      key: "sum",
      header: <span className="block text-right">Summe</span>,
      width: pixel(68),
      align: "end",
      renderCell: (row) => (
        <span className="font-semibold tabular-nums">{row.totalCount}</span>
      ),
    },
    ...family.sizes.map(
      (size): TableColumn<Row> => ({
        key: `size-${size}`,
        header:
          size === "Einheitsgröße" ? (
            <span className="block text-center whitespace-nowrap" title={size}>
              Einh.
            </span>
          ) : (
            <span className="block text-center tabular-nums">{size}</span>
          ),
        width: pixel(sizeWidth(size)),
        renderCell: (row) => {
          const stock = row.sizes.find((s) => s.size === size)
          return stock ? (
            <Count count={stock.count} isTinted={isTinted} />
          ) : null
        },
      }),
    ),
    // Takes the remaining width so the size columns stay narrow.
    {
      key: "filler",
      header: "",
      width: proportional(1, { minWidth: 1 }),
      renderCell: () => null,
    },
  ]
  return (
    <div lang="de" className="matrix">
      <Table<Row>
        data={family.types as Row[]}
        columns={columns}
        idKey={(row) => row.typeId}
        density="compact"
        hasHover
        plugins={isPhone ? { sticky } : undefined}
      />
    </div>
  )
}

export function StockMatrix({
  types,
  isTinted = true,
}: {
  types: TypeStock[]
  /** Red and amber only make sense where the stock is there to be taken. */
  isTinted?: boolean
}) {
  return (
    <div className="flex flex-col">
      {sizeFamilies(types, compareSizes).map((family) => (
        <FamilyTable key={family.id} family={family} isTinted={isTinted} />
      ))}
    </div>
  )
}

export function MatrixLegend() {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-(--color-text-secondary)">
      <span className="flex items-center gap-1.5">
        <span className="size-3 rounded-sm bg-(--color-error-muted)" />0 nichts
        da
      </span>
      <span className="flex items-center gap-1.5">
        <span className="size-3 rounded-sm bg-(--color-warning-muted)" />
        1–2 knapp
      </span>
      <span>Leeres Feld: Größe gibt es nicht</span>
    </p>
  )
}
