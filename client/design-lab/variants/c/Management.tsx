import { Banner } from "@astryxdesign/core/Banner"
import { Button } from "@astryxdesign/core/Button"
import { List, ListItem } from "@astryxdesign/core/List"
import { ProgressBar } from "@astryxdesign/core/ProgressBar"
import { Skeleton } from "@astryxdesign/core/Skeleton"
import { Text } from "@astryxdesign/core/Text"
import { countLabel } from "@lab/shared/labels"
import { useStock } from "@lab/shared/useStock"
import { Empty, Page, PageTitle, SectionTitle } from "@lab/variants/c/parts"
import { ArrowRight } from "lucide-react"

const AREAS = [
  {
    title: "Kleidungsstücke",
    description: "Alle vorhandenen Kleidungsstücke",
    href: "/clothing-management/items",
  },
  {
    title: "Kleidungstypen",
    description: "Alle vorhandenen Kleidungstypen",
    href: "/clothing-management/types",
  },
  {
    title: "Standorte",
    description: "Alle vorhandenen Standorte",
    href: "/clothing-management/locations",
  },
]

export function Management() {
  const stock = useStock()
  const isEmpty = !stock.isLoading && stock.totals.all === 0

  return (
    <Page>
      <PageTitle
        title="Klamotten Management"
        lead={
          <Text as="p" display="block" color="secondary">
            Wähle einen Bereich aus, den du verwalten möchtest.
          </Text>
        }
      />

      <div className="mt-8 border-y border-border">
        <List hasDividers edge="flush">
          {AREAS.map((area) => (
            <ListItem
              key={area.href}
              href={area.href}
              label={
                <div className="py-2">
                  <Text as="p" display="block" size="xl" weight="medium">
                    {area.title}
                  </Text>
                  <Text as="p" display="block" color="secondary">
                    {area.description}
                  </Text>
                </div>
              }
              endContent={
                <ArrowRight
                  className="size-5 text-(--color-icon-accent)"
                  aria-hidden="true"
                />
              }
            />
          ))}
        </List>
      </div>

      <section className="mt-12 md:mt-16">
        <SectionTitle>Bestand</SectionTitle>
        {stock.isLoading && (
          <div className="mt-4 flex flex-col gap-4">
            <Skeleton width="100%" height={80} />
            <Skeleton width="100%" height={80} />
          </div>
        )}
        {stock.isError && (
          <div className="mt-4">
            <Banner
              status="error"
              title="Bestandsübersicht konnte nicht geladen werden."
            />
          </div>
        )}
        {isEmpty && (
          <div className="mt-4">
            <Empty
              title="Noch keine Kleidung erfasst"
              description={
                stock.byType.length === 0
                  ? "Es sind noch keine Kleidungstypen vorhanden."
                  : "Lege Kleidungsstücke an, dann siehst du hier den Bestand."
              }
              action={
                <Button
                  label={
                    stock.byType.length === 0
                      ? "Kleidungstypen verwalten"
                      : "Neues Kleidungsstück"
                  }
                  variant="primary"
                  href={
                    stock.byType.length === 0
                      ? "/clothing-management/types"
                      : "/clothing-management/items/new"
                  }
                />
              }
            />
          </div>
        )}
        {!isEmpty && (
          <ul className="mt-4 border-t border-border">
            {stock.byType.map((type) => {
              const max = Math.max(1, ...type.sizes.map((s) => s.count))
              return (
                <li key={type.typeId} className="border-b border-border py-6">
                  <div className="flex items-baseline justify-between gap-6">
                    <Text weight="medium" size="lg" textWrap="pretty">
                      {type.typeName}
                    </Text>
                    <Text hasTabularNumbers className="shrink-0">
                      {countLabel(type.totalCount)}
                    </Text>
                  </div>
                  <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(4.25rem,1fr))] gap-x-3 gap-y-4 sm:grid-cols-[repeat(auto-fill,5rem)]">
                    {type.sizes.map(({ size, count }) => (
                      <li
                        key={size}
                        className={`flex flex-col justify-end gap-1 ${
                          size.length > 6 ? "col-span-2" : ""
                        }`}
                      >
                        <span className="flex items-baseline justify-between gap-2 whitespace-nowrap tabular-nums">
                          <span className="font-medium">{size}</span>
                          <span className="text-sm text-(--color-text-secondary)">
                            {count}
                          </span>
                        </span>
                        <ProgressBar
                          label={`${type.typeName}, Größe ${size}: ${count}`}
                          isLabelHidden
                          value={count}
                          max={max}
                        />
                      </li>
                    ))}
                  </ul>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </Page>
  )
}
