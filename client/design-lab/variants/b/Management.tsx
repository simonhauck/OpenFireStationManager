import { Button } from "@astryxdesign/core/Button"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import {
  pixel,
  proportional,
  Table,
  type TableColumn,
} from "@astryxdesign/core/Table"
import { countLabel } from "@lab/shared/labels"
import { useItemsTable } from "@lab/shared/useItemsTable"
import { useStock } from "@lab/shared/useStock"
import { hyphenate } from "./matrix"
import { LoadError, Loading, PageHeader, Panel, useLayout } from "./parts"
import { StockMatrix } from "./StockMatrix"

type TypeRow = {
  id: number
  name: string
  pool: number
  laundry: number
  lockers: number
  elsewhere: number
  total: number
}

export function Management() {
  const stock = useStock()
  const items = useItemsTable()
  const isPhone = useLayout() === "phone"

  const rows: TypeRow[] = stock.byType.map((type) => {
    const own = items.sortedRows.filter((row) => row.typeId === type.typeId)
    const count = (kind: string) =>
      own.filter((row) => row.locationType === kind).length
    const pool = count("POOL")
    const laundry = count("WAESCHE")
    const lockers = count("PERSONAL")
    return {
      id: type.typeId,
      name: type.typeName,
      pool,
      laundry,
      lockers,
      elsewhere: own.length - pool - laundry - lockers,
      total: type.totalCount,
    }
  })

  const number = (
    key: "pool" | "laundry" | "lockers" | "elsewhere" | "total",
    header: string,
  ): TableColumn<TypeRow> => ({
    key,
    header: <span className="block text-right leading-tight">{header}</span>,
    width: pixel(isPhone ? 62 : 112),
    align: "end",
    renderCell: (row) => (
      <span
        className={`tabular-nums ${key === "total" ? "font-semibold" : row[key] === 0 ? "text-(--color-text-secondary)" : ""}`}
      >
        {row[key]}
      </span>
    ),
  })

  const columns: TableColumn<TypeRow>[] = [
    {
      key: "name",
      header: "Typ",
      width: proportional(1, { minWidth: isPhone ? 140 : 220 }),
      renderCell: (row) => (
        <span
          lang="de"
          className="line-clamp-2 leading-tight whitespace-normal"
          title={row.name}
        >
          {hyphenate(row.name)}
        </span>
      ),
    },
    number("pool", "im Pool"),
    number("laundry", "in der Wäsche"),
    number("lockers", "in Spinden"),
    number("elsewhere", "anderswo"),
    number("total", "gesamt"),
  ]

  return (
    <>
      <PageHeader
        title="Klamotten Management"
        meta={stock.isLoading ? undefined : countLabel(stock.totals.all)}
        actions={
          <div className="grid w-full grid-cols-2 gap-2 md:flex md:w-auto [&>:last-child]:col-span-2">
            <Button label="Kleidungsstücke" href="/clothing-management/items" />
            <Button label="Kleidungstypen" href="/clothing-management/types" />
            <Button label="Standorte" href="/clothing-management/locations" />
          </div>
        }
      />
      {stock.isLoading || items.isLoading ? (
        <Loading />
      ) : stock.isError || items.isError ? (
        <LoadError message="Bestandsübersicht konnte nicht geladen werden." />
      ) : rows.length === 0 ? (
        <div className="p-8">
          <EmptyState
            title="Es sind noch keine Kleidungstypen vorhanden."
            actions={
              <Button
                label="Kleidungstyp anlegen"
                variant="primary"
                href="/clothing-management/types"
              />
            }
          />
        </div>
      ) : (
        <div className="flex flex-col gap-3 p-3 md:p-4">
          <Panel title="Bestand nach Größe">
            <StockMatrix types={stock.byType} isTinted={false} />
          </Panel>
          <Panel title="Bestand nach Typ">
            <Table<TypeRow>
              data={rows}
              columns={columns}
              idKey="id"
              density="compact"
              hasHover
            />
          </Panel>
        </div>
      )}
    </>
  )
}
