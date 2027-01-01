import { Button } from "@astryxdesign/core/Button"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { countLabel } from "@lab/shared/labels"
import { useStock } from "@lab/shared/useStock"
import { useState } from "react"
import { useClothingLocations } from "#/clothing/service/clothingLocationsQueries"
import {
  ActionBar,
  LoadError,
  Loading,
  PageHeader,
  Panel,
  useIsKleiderwart,
} from "./parts"
import { MatrixLegend, StockMatrix } from "./StockMatrix"

/** PROPOSAL: "Alle Pools" adds up every pool; today each is shown on its own. */
const ALL_POOLS = 0

export function Pool() {
  const stock = useStock()
  const { data: locations } = useClothingLocations()
  const isKleiderwart = useIsKleiderwart()
  const [selectedId, setSelectedId] = useState(ALL_POOLS)

  const places = [...stock.pools, ...stock.laundries]
  const selected = places.find((place) => place.locationId === selectedId)
  const comment = locations?.find((l) => l.id === selectedId)?.comment
  const options = [
    { id: ALL_POOLS, name: "Alle Pools", total: stock.totals.pool },
    ...places.map((place) => ({
      id: place.locationId,
      name: place.locationName,
      total: place.totalCount,
    })),
  ]
  const types = selected?.types ?? stock.poolTotals
  const isLaundry = selected?.kind === "WAESCHE"

  return (
    <>
      <PageHeader
        title="Pool Klamotten"
        actions={<ActionBar withStocktaking />}
      />
      {stock.isLoading ? (
        <Loading />
      ) : stock.isError ? (
        <LoadError message="Übersicht konnte nicht geladen werden." />
      ) : places.length === 0 ? (
        <div className="p-8">
          <EmptyState
            title="Es sind keine Standorte für die Anzeige konfiguriert."
            actions={
              <Button
                label="Standorte anlegen"
                href="/clothing-management/locations"
              />
            }
          />
        </div>
      ) : (
        <div className="flex flex-col gap-3 p-3 md:p-4">
          <fieldset className="flex overflow-x-auto rounded-md border border-border bg-(--color-background-surface) min-[1200px]:grid min-[1200px]:auto-cols-fr min-[1200px]:grid-flow-col">
            <legend className="sr-only">Standort</legend>
            {options.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={option.id === selectedId}
                title={option.name}
                onClick={() => setSelectedId(option.id)}
                className="flex w-40 shrink-0 cursor-pointer flex-col justify-between gap-1 border-r border-b-2 border-r-border border-b-transparent px-3 py-2 text-left last:border-r-0 hover:bg-(--color-background-muted) aria-pressed:border-b-(--color-accent) aria-pressed:bg-(--color-accent-muted) min-[1200px]:w-auto"
              >
                <span className="line-clamp-2 text-xs leading-tight text-(--color-text-secondary)">
                  {option.name}
                </span>
                <span className="text-xl font-semibold tabular-nums">
                  {option.total}
                </span>
              </button>
            ))}
          </fieldset>
          <Panel
            title={selected?.locationName ?? "Alle Pools"}
            aside={
              <div className="flex flex-wrap items-center gap-3">
                {!isLaundry && <MatrixLegend />}
                {selected && isKleiderwart && (
                  <Button
                    label="Details"
                    size="sm"
                    href={`/clothing-management/locations/${selected.locationId}`}
                  />
                )}
              </div>
            }
          >
            <p className="border-b border-border px-3 py-1.5 text-sm text-(--color-text-secondary) tabular-nums">
              {isLaundry
                ? "Kleidung in der Wäsche"
                : "Verfügbare Pool-Kleidung"}
              {": "}
              {countLabel(selected?.totalCount ?? stock.totals.pool)}
              {comment ? ` · ${comment}` : ""}
            </p>
            {types.length === 0 ? (
              <EmptyState
                title="Keine Kleidungstypen vorhanden."
                isCompact
                actions={
                  <Button
                    label="Kleidungstypen"
                    href="/clothing-management/types"
                  />
                }
              />
            ) : (
              <StockMatrix types={types} isTinted={!isLaundry} />
            )}
          </Panel>
        </div>
      )}
    </>
  )
}
