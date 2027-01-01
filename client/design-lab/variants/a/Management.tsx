import { Button } from "@astryxdesign/core/Button"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { useLinkComponent } from "@astryxdesign/core/Link"
import { useLocationOptions } from "@lab/shared/flows"
import { useStock } from "@lab/shared/useStock"
import { ChevronRight, ClipboardList, MapPin, Tags } from "lucide-react"
import type { ReactNode } from "react"
import {
  LoadError,
  Loading,
  Page,
  PageHead,
  Section,
  Sheet,
  TypeRow,
} from "./parts"

function AreaRow({
  title,
  description,
  href,
  icon,
  count,
}: {
  title: string
  description: string
  href: string
  icon: ReactNode
  count: number | undefined
}) {
  const LinkComponent = useLinkComponent()
  return (
    <LinkComponent
      href={href}
      className="flex min-h-20 items-center gap-4 px-4 py-3 text-primary no-underline hover:bg-muted"
    >
      <span aria-hidden="true" className="[&>svg]:size-7">
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-bold font-heading text-2xl leading-tight">
          {title}
        </span>
        <span className="text-secondary text-sm">{description}</span>
      </span>
      {count !== undefined && (
        <span className="font-bold font-heading text-3xl tabular-nums">
          {count}
        </span>
      )}
      <ChevronRight className="size-6 shrink-0" aria-hidden="true" />
    </LinkComponent>
  )
}

export function Management() {
  const { byType, totals, isLoading, isError } = useStock()
  const locationCount =
    useLocationOptions("POOL").length +
    useLocationOptions("WAESCHE").length +
    useLocationOptions("PERSONAL").length +
    useLocationOptions("OTHER").length

  return (
    <Page>
      <PageHead title="Klamotten Management" />

      <Sheet>
        <AreaRow
          title="Kleidungsstücke"
          description="Alle vorhandenen Kleidungsstücke"
          href="/clothing-management/items"
          icon={<ClipboardList />}
          count={isLoading ? undefined : totals.all}
        />
        <AreaRow
          title="Kleidungstypen"
          description="Arten von Schutzkleidung"
          href="/clothing-management/types"
          icon={<Tags />}
          count={isLoading ? undefined : byType.length}
        />
        <AreaRow
          title="Standorte"
          description="Pools, Wäschekörbe und Spinde"
          href="/clothing-management/locations"
          icon={<MapPin />}
          count={isLoading ? undefined : locationCount}
        />
      </Sheet>

      <Section title="Bestand nach Typ">
        {isLoading && <Loading />}
        {isError && (
          <LoadError message="Bestandsübersicht konnte nicht geladen werden." />
        )}
        {!isLoading && !isError && byType.length === 0 && (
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
        )}
        {byType.length > 0 && (
          <Sheet>
            {byType.map((type) => (
              <TypeRow
                key={type.typeId}
                name={type.typeName}
                total={type.totalCount}
                sizes={type.sizes}
              />
            ))}
          </Sheet>
        )}
      </Section>
    </Page>
  )
}
