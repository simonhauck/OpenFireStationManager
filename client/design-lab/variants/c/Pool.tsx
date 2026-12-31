import { Banner } from "@astryxdesign/core/Banner"
import { Button } from "@astryxdesign/core/Button"
import { Collapsible } from "@astryxdesign/core/Collapsible"
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu"
import { useMediaQuery } from "@astryxdesign/core/hooks"
import { Link } from "@astryxdesign/core/Link"
import { Skeleton } from "@astryxdesign/core/Skeleton"
import { Text } from "@astryxdesign/core/Text"
import { countLabel } from "@lab/shared/labels"
import {
  type LocationStock,
  type SizeStock,
  useStock,
} from "@lab/shared/useStock"
import { Empty, Page, PageTitle, SectionTitle } from "@lab/variants/c/parts"
import { useQuery } from "@tanstack/react-query"
import { meQuery } from "#/api/auth.queries"
import { hasRequiredRole } from "#/api/auth.utils"

const ACTIONS = [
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

/** The size run set as text: "52 ×5". Nothing left is struck through. */
function SizeRun({ sizes }: { sizes: SizeStock[] }) {
  if (sizes.length === 0) {
    return <Text type="supporting">Keine Kleidungsstücke vorhanden.</Text>
  }
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(3.75rem,1fr))] gap-x-2 gap-y-2 md:grid-cols-[repeat(auto-fill,3.75rem)]">
      {sizes.map(({ size, count }) => (
        <li
          key={size}
          className={`flex items-baseline gap-1 whitespace-nowrap tabular-nums ${
            size.length > 3 ? "col-span-2" : ""
          } ${count === 0 ? "text-(--color-text-secondary) line-through" : ""}`}
        >
          <span className={`text-lg ${count === 0 ? "" : "font-medium"}`}>
            {size}
          </span>
          <span className="text-sm text-(--color-text-secondary)">
            ×{count}
          </span>
        </li>
      ))}
    </ul>
  )
}

function TypeRows({ location }: { location: LocationStock }) {
  if (location.types.length === 0) {
    return <Text type="supporting">Keine Kleidungstypen vorhanden.</Text>
  }
  return (
    <ul className="border-t border-border">
      {location.types.map((type) => (
        <li
          key={type.typeId}
          className="grid gap-x-8 gap-y-2 border-b border-border py-4 md:grid-cols-[14rem_minmax(0,1fr)]"
        >
          <div className="min-w-0">
            <Text as="p" display="block" weight="medium" textWrap="pretty">
              {type.typeName}
            </Text>
            <Text as="p" display="block" type="supporting" hasTabularNumbers>
              {countLabel(type.totalCount)}
            </Text>
          </div>
          <SizeRun sizes={type.sizes} />
        </li>
      ))}
    </ul>
  )
}

export function Pool() {
  const stock = useStock()
  const isPhone = useMediaQuery("(max-width: 767px)")
  const { data: me } = useQuery(meQuery())
  const isKeeper = hasRequiredRole(me?.user?.roles ?? [], ["KLEIDERWART"])
  const menuItems = [
    ...(isPhone ? ACTIONS : []),
    ...(isKeeper ? KEEPER_ACTIONS : []),
  ]
  const isEmpty =
    !stock.isLoading && (stock.totals.all === 0 || stock.pools.length === 0)

  return (
    <Page>
      <PageTitle title="Pool Klamotten" />
      <div className="mt-6 flex flex-wrap gap-2">
        <Button
          label="Klamotten tauschen"
          variant="primary"
          size="lg"
          href="/pool-clothing/checkout"
        />
        {isPhone ? (
          <DropdownMenu
            button={{ label: "Weitere Aktionen", size: "lg" }}
            items={menuItems}
          />
        ) : (
          <div className="-mx-3 mt-2 flex w-full flex-wrap">
            {ACTIONS.map((action) => (
              <Button key={action.href} variant="ghost" {...action} />
            ))}
            {menuItems.length > 0 && (
              <DropdownMenu
                button={{ label: "Weitere Aktionen", variant: "ghost" }}
                items={menuItems}
              />
            )}
          </div>
        )}
      </div>

      {stock.isLoading && (
        <div className="mt-10 flex flex-col gap-4">
          <Skeleton width="40%" height={28} />
          <Skeleton width="100%" height={64} />
          <Skeleton width="100%" height={64} />
        </div>
      )}
      {stock.isError && (
        <div className="mt-8">
          <Banner
            status="error"
            title="Übersicht konnte nicht geladen werden."
          />
        </div>
      )}
      {isEmpty && (
        <div className="mt-10">
          {stock.pools.length === 0 ? (
            <Empty
              title="Es sind keine Standorte für die Anzeige konfiguriert."
              action={
                <Button
                  label="Standorte verwalten"
                  href="/clothing-management/locations"
                />
              }
            />
          ) : (
            <Empty
              title="Noch keine Kleidung erfasst"
              description="Lege Kleidungsstücke an, dann siehst du hier den Bestand."
              action={
                <Button
                  label="Neues Kleidungsstück"
                  href="/clothing-management/items/new"
                />
              }
            />
          )}
        </div>
      )}

      {!isEmpty &&
        stock.pools.map((location) => (
          <section key={location.locationId} className="mt-12 md:mt-16">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6">
              <SectionTitle>{location.locationName}</SectionTitle>
              <div className="flex items-baseline gap-5">
                <Text hasTabularNumbers size="lg">
                  {countLabel(location.totalCount)}
                </Text>
                <Link
                  href={`/clothing-management/locations/${location.locationId}`}
                  className="inline-flex min-h-11 items-center sm:min-h-0"
                >
                  Details
                </Link>
              </div>
            </div>
            <TypeRows location={location} />
          </section>
        ))}

      {!isEmpty && stock.laundries.length > 0 && (
        <section className="mt-12 md:mt-16">
          <SectionTitle>In der Wäsche</SectionTitle>
          <div className="mt-3 border-t border-border">
            {stock.laundries.map((location) => (
              <div
                key={location.locationId}
                className="border-b border-border py-2"
              >
                <Collapsible
                  defaultIsOpen={false}
                  trigger={
                    <span className="flex min-h-11 flex-wrap items-center gap-x-3">
                      <Text weight="medium" size="lg">
                        {location.locationName}
                      </Text>
                      <Text color="secondary" hasTabularNumbers>
                        {countLabel(location.totalCount)}
                      </Text>
                    </span>
                  }
                >
                  <div className="py-2">
                    <Link
                      href={`/clothing-management/locations/${location.locationId}`}
                      className="inline-flex min-h-11 items-center sm:min-h-0 sm:pb-3"
                    >
                      Details
                    </Link>
                    <TypeRows location={location} />
                  </div>
                </Collapsible>
              </div>
            ))}
          </div>
        </section>
      )}
    </Page>
  )
}
