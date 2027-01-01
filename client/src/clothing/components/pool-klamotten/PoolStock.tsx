import { Button } from "@astryxdesign/core/Button"
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Tab, TabList } from "@astryxdesign/core/TabList"
import { useState } from "react"
import StockSheet from "#/clothing/stock/StockSheet"
import type { LocationStock } from "#/clothing/stock/stock"
import { useLocationStock } from "#/clothing/stock/useStock"
import ErrorState from "#/components/base/ErrorState"
import ListSkeleton from "#/components/base/ListSkeleton"
import RenderIf from "#/components/base/RenderIf"
import RoleGuard from "#/components/base/RoleGuard"
import { countLabel } from "#/lib/countLabel"

const KLEIDERWART_ACTIONS = [
  {
    label: "Inventarisierung starten",
    href: "/pool-clothing/inventory-reconciliation",
  },
  { label: "Umlagerung starten", href: "/pool-clothing/relocation" },
]

/** What lies in each pool and laundry location, every size visible at once. */
export default function PoolStock() {
  const { locations, isLoading, isError } = useLocationStock()
  const [selectedId, setSelectedId] = useState<string>()
  const location =
    locations.find(({ locationId }) => String(locationId) === selectedId) ??
    locations[0]

  if (isLoading) return <ListSkeleton label="Übersicht wird geladen..." />
  if (isError) {
    return <ErrorState message="Übersicht konnte nicht geladen werden." />
  }
  if (location === undefined) return <NoLocations />

  return (
    <div className="flex flex-col gap-5">
      <TabList
        value={String(location.locationId)}
        onChange={setSelectedId}
        size="md"
        hasDivider
        overflow="scroll"
      >
        {locations.map(({ locationId, locationName, totalCount }) => (
          <Tab
            key={locationId}
            value={String(locationId)}
            label={locationName}
            endContent={
              <span className="text-secondary tabular-nums">{totalCount}</span>
            }
          />
        ))}
      </TabList>
      <LocationStockView location={location} />
    </div>
  )
}

function LocationStockView({ location }: { location: LocationStock }) {
  return (
    <section
      aria-label={location.locationName}
      data-testid={`section-${location.locationName}`}
      className="flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-secondary tabular-nums">
          {countLabel(location.totalCount)} in {location.locationName}
        </span>
        <RoleGuard allowedRoles={["KLEIDERWART"]} hideChildComponent>
          <div className="flex flex-wrap gap-2">
            <Button
              label="Details"
              href={`/clothing-management/locations/${location.locationId}`}
            />
            <DropdownMenu
              button={{ label: "Weitere Aktionen", variant: "ghost" }}
              alignment="end"
              items={KLEIDERWART_ACTIONS}
            />
          </div>
        </RoleGuard>
      </div>

      <RenderIf when={location.types.length === 0}>
        <EmptyState title="Keine Kleidungstypen vorhanden." />
      </RenderIf>
      <RenderIf when={location.types.length > 0}>
        <StockSheet types={location.types} />
      </RenderIf>
    </section>
  )
}

function NoLocations() {
  return (
    <EmptyState
      title="Es sind keine Standorte für die Anzeige konfiguriert."
      actions={
        <RoleGuard allowedRoles={["KLEIDERWART"]} hideChildComponent>
          <Button
            label="Standorte öffnen"
            href="/clothing-management/locations"
          />
        </RoleGuard>
      }
    />
  )
}
