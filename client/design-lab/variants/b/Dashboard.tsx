import { Button } from "@astryxdesign/core/Button"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { countLabel, stockLevel } from "@lab/shared/labels"
import { useStock } from "@lab/shared/useStock"
import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { meQuery } from "#/api/auth.queries"
import { hyphenate } from "./matrix"
import { ActionBar, LoadError, Loading, PageHeader, Panel } from "./parts"
import { MatrixLegend, StockMatrix } from "./StockMatrix"

const SCARCE_PREVIEW = 14

export function Dashboard() {
  const stock = useStock()
  const { data: me } = useQuery(meQuery())
  const name = me?.user?.firstName ?? me?.user?.username
  const isEmpty = !stock.isLoading && stock.totals.all === 0

  return (
    <>
      <PageHeader
        title="Übersicht"
        meta={name ? `Willkommen, ${name}` : "Willkommen"}
        actions={<ActionBar />}
      />
      {stock.isLoading ? (
        <Loading />
      ) : stock.isError ? (
        <LoadError message="Übersicht konnte nicht geladen werden." />
      ) : isEmpty ? (
        <div className="p-8">
          <EmptyState
            title="Noch keine Kleidung erfasst"
            description="Lege zuerst Kleidungstypen an, danach einzelne Kleidungsstücke."
            actions={
              <>
                <Button
                  label="Kleidungstypen"
                  href="/clothing-management/types"
                />
                <Button
                  label="Neues Kleidungsstück"
                  href="/clothing-management/items/new"
                />
              </>
            }
          />
        </div>
      ) : (
        <div className="flex flex-col gap-3 p-3 md:p-4">
          <Figures totals={stock.totals} />
          <div className="grid items-start gap-3 min-[1200px]:grid-cols-[minmax(0,1fr)_18.5rem]">
            <Panel title="Bestand in den Pools" aside={<MatrixLegend />}>
              <StockMatrix types={stock.poolTotals} />
            </Panel>
            <Scarce stock={stock} />
          </div>
        </div>
      )}
    </>
  )
}

function Figures({
  totals,
}: {
  totals: ReturnType<typeof useStock>["totals"]
}) {
  const elsewhere =
    totals.all -
    totals.pool -
    totals.laundry -
    totals.lockers -
    totals.withoutLocation
  const figures = [
    { label: "Im Pool", value: totals.pool },
    { label: "In der Wäsche", value: totals.laundry },
    { label: "In Spinden", value: totals.lockers },
    { label: "Ohne Standort", value: totals.withoutLocation },
    {
      label: "Gesamt",
      value: totals.all,
      note: elsewhere > 0 ? `${elsewhere} sonstige` : undefined,
    },
  ]
  return (
    <dl className="grid grid-cols-5 divide-x divide-border rounded-md border border-border bg-(--color-background-surface)">
      {figures.map((figure) => (
        <div
          key={figure.label}
          className="flex min-w-0 flex-col justify-between gap-1 px-2 py-2 md:px-3"
        >
          <dt className="text-xs leading-tight text-(--color-text-secondary)">
            {figure.label}
          </dt>
          <dd className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-xl font-semibold tabular-nums">
              {figure.value}
            </span>
            {figure.note && (
              <span className="text-xs text-(--color-text-secondary)">
                {figure.note}
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** PROPOSAL: "Knapp im Pool" lists sizes with 0 to 2 pieces in all pools. */
function Scarce({ stock }: { stock: ReturnType<typeof useStock> }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const inLaundry = (typeId: number, size: string) =>
    stock.laundries.reduce(
      (sum, location) =>
        sum +
        (location.types
          .find((type) => type.typeId === typeId)
          ?.sizes.find((s) => s.size === size)?.count ?? 0),
      0,
    )
  const rows = stock.poolTotals
    .flatMap((type) =>
      type.sizes
        .filter((size) => stockLevel(size.count) !== "ok")
        .map((size) => ({
          ...size,
          typeId: type.typeId,
          typeName: type.typeName,
          laundry: inLaundry(type.typeId, size.size),
        })),
    )
    .sort((a, b) => a.count - b.count || b.laundry - a.laundry)
  const visible = isExpanded ? rows : rows.slice(0, SCARCE_PREVIEW)

  return (
    <Panel
      title="Knapp im Pool"
      aside={
        <span className="text-xs text-(--color-text-secondary) tabular-nums">
          {countLabel(rows.length, "Größe", "Größen")}
        </span>
      }
    >
      <ul className="divide-y divide-border">
        {visible.map((row) => (
          <li
            key={`${row.typeId}-${row.size}`}
            className="flex items-center gap-3 px-3 py-1.5"
          >
            <span
              className={`flex h-7 min-w-12 shrink-0 items-center justify-center rounded-sm px-1 text-sm font-semibold tabular-nums ${row.count === 0 ? "bg-(--color-error-muted)" : "bg-(--color-warning-muted)"}`}
              title={row.size}
            >
              {row.size === "Einheitsgröße" ? "Einh." : row.size}
            </span>
            <span className="min-w-0">
              <span
                lang="de"
                className="block truncate text-sm leading-tight"
                title={row.typeName}
              >
                {hyphenate(row.typeName)}
              </span>
              <span className="block text-xs text-(--color-text-secondary) tabular-nums">
                {row.count} im Pool, {row.laundry} in der Wäsche
              </span>
            </span>
          </li>
        ))}
      </ul>
      {rows.length > SCARCE_PREVIEW && (
        <div className="border-t border-border p-1">
          <Button
            label={
              isExpanded ? "Weniger anzeigen" : `Alle ${rows.length} anzeigen`
            }
            variant="ghost"
            width="100%"
            onClick={() => setIsExpanded(!isExpanded)}
          />
        </div>
      )}
    </Panel>
  )
}
