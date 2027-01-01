import { Button } from "@astryxdesign/core/Button"
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Tab, TabList } from "@astryxdesign/core/TabList"
import { countLabel } from "@lab/shared/labels"
import { useStock } from "@lab/shared/useStock"
import { useState } from "react"
import { LoadError, Loading, Sheet, TypeRow } from "./parts"

const KEEPER_ACTIONS = [
  {
    label: "Inventarisierung starten",
    href: "/pool-clothing/inventory-reconciliation",
  },
  { label: "Umlagerung starten", href: "/pool-clothing/relocation" },
]

/** What lies in each pool and laundry location, every size visible at once. */
export function PoolStock({ isKeeper }: { isKeeper: boolean }) {
  const { pools, laundries, isLoading, isError } = useStock()
  const [selected, setSelected] = useState<string>()
  const locations = [...pools, ...laundries]
  const location =
    locations.find((l) => String(l.locationId) === selected) ?? locations[0]

  return (
    <>
      {isLoading && <Loading />}
      {isError && (
        <LoadError message="Übersicht konnte nicht geladen werden." />
      )}
      {!isLoading && !isError && !location && (
        <EmptyState
          title="Es sind keine Standorte für die Anzeige konfiguriert."
          actions={
            isKeeper && (
              <Button
                label="Standorte öffnen"
                variant="secondary"
                href="/clothing-management/locations"
              />
            )
          }
        />
      )}

      {location && (
        <div className="flex flex-col gap-5">
          <TabList
            value={String(location.locationId)}
            onChange={setSelected}
            size="md"
            hasDivider
            overflow="scroll"
          >
            {locations.map((l) => (
              <Tab
                key={l.locationId}
                value={String(l.locationId)}
                label={l.locationName}
                endContent={
                  <span className="text-secondary tabular-nums">
                    {l.totalCount}
                  </span>
                }
              />
            ))}
          </TabList>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-secondary tabular-nums">
              {countLabel(location.totalCount)}
              {location.kind === "WAESCHE" ? " in der Wäsche" : " im Pool"}
            </span>
            {isKeeper && (
              <div className="flex flex-wrap gap-2">
                <Button
                  label="Details"
                  href={`/clothing-management/locations/${location.locationId}`}
                />
                <DropdownMenu
                  button={{ label: "Weitere Aktionen", variant: "ghost" }}
                  alignment="end"
                  items={KEEPER_ACTIONS}
                />
              </div>
            )}
          </div>

          {location.types.length === 0 ? (
            <EmptyState title="Keine Kleidungstypen vorhanden." />
          ) : (
            <Sheet>
              {location.types.map((type) => (
                <TypeRow
                  key={type.typeId}
                  name={type.typeName}
                  total={type.totalCount}
                  sizes={type.sizes}
                />
              ))}
            </Sheet>
          )}
        </div>
      )}
    </>
  )
}
