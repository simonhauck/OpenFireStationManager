import { Button } from "@astryxdesign/core/Button"
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Heading } from "@astryxdesign/core/Heading"
import { Tab, TabList } from "@astryxdesign/core/TabList"
import { countLabel } from "@lab/shared/labels"
import { useStock } from "@lab/shared/useStock"
import { useState } from "react"
import { hasRequiredRole } from "#/api/auth.utils"
import {
  LoadError,
  Loading,
  Page,
  PageHead,
  Sheet,
  TypeRow,
  useIsPhone,
} from "./parts"
import { useMe } from "./Shell"

const RETURNS = [
  {
    label: "Klamotten in die Wäsche geben",
    href: "/pool-clothing/return?returnTarget=WAESCHE",
  },
  {
    label: "Klamotten zurück in den Pool geben",
    href: "/pool-clothing/return?returnTarget=POOL",
  },
]
const KEEPER_ACTIONS = [
  {
    label: "Inventarisierung starten",
    href: "/pool-clothing/inventory-reconciliation",
  },
  { label: "Umlagerung starten", href: "/pool-clothing/relocation" },
]

export function Pool() {
  const isPhone = useIsPhone()
  const { pools, laundries, isLoading, isError } = useStock()
  const { roles } = useMe()
  const isKeeper = hasRequiredRole(roles, ["KLEIDERWART"])
  const menuItems = [
    ...(isPhone ? RETURNS : []),
    ...(isKeeper ? KEEPER_ACTIONS : []),
  ]
  const [selected, setSelected] = useState<string>()
  const locations = [...pools, ...laundries]
  const location =
    locations.find((l) => String(l.locationId) === selected) ?? locations[0]

  return (
    <Page>
      <PageHead
        title="Pool Klamotten"
        actions={
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <Button
              label="Klamotten tauschen"
              variant="primary"
              size="lg"
              href="/pool-clothing/checkout"
            />
            {!isPhone &&
              RETURNS.map((action) => (
                <Button key={action.href} size="lg" {...action} />
              ))}
            {menuItems.length > 0 && (
              <DropdownMenu
                button={{
                  label: "Weitere Aktionen",
                  variant: isPhone ? "secondary" : "ghost",
                  size: "lg",
                }}
                alignment="end"
                items={menuItems}
              />
            )}
          </div>
        }
      />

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

          <div className="flex items-end justify-between gap-3">
            <div className="flex min-w-0 flex-col">
              <Heading level={2}>{location.locationName}</Heading>
              <span className="text-secondary tabular-nums">
                {countLabel(location.totalCount)}
                {location.kind === "WAESCHE" ? " in der Wäsche" : " im Pool"}
              </span>
            </div>
            {isKeeper && (
              <Button
                label="Details"
                href={`/clothing-management/locations/${location.locationId}`}
              />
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
    </Page>
  )
}
