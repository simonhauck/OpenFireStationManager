import { Button } from "@astryxdesign/core/Button"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { useLinkComponent } from "@astryxdesign/core/Link"
import {
  ChevronRight,
  ClipboardList,
  History,
  type LucideIcon,
  MapPin,
  Tags,
} from "lucide-react"
import { useClothingLocations } from "#/clothing/service/clothingLocationsQueries"
import StockSheet from "#/clothing/stock/StockSheet"
import { useTypeStock } from "#/clothing/stock/useStock"
import ErrorState from "#/components/base/ErrorState"
import ListSkeleton from "#/components/base/ListSkeleton"
import PageSection from "#/components/base/PageSection"
import PageSubSection from "#/components/base/PageSubSection"
import RenderIf from "#/components/base/RenderIf"
import RoleGuard from "#/components/base/RoleGuard"
import Sheet from "#/components/base/Sheet"

export default function ClothingManagementOverviewPage() {
  return (
    <RoleGuard allowedRoles={["KLEIDERWART"]}>
      <ClothingManagementOverview />
    </RoleGuard>
  )
}

function ClothingManagementOverview() {
  const { types, isLoading, isError } = useTypeStock()
  const { data: locations } = useClothingLocations()
  const hasStock = !isLoading && !isError
  const itemCount = types.reduce((sum, type) => sum + type.totalCount, 0)

  return (
    <PageSection title="Klamotten Management">
      <Sheet>
        <AreaRow
          title="Kleidungsstücke"
          description="Alle vorhandenen Kleidungsstücke"
          href="/clothing-management/items"
          icon={ClipboardList}
          count={hasStock ? itemCount : undefined}
        />
        <AreaRow
          title="Kleidungstypen"
          description="Arten von Schutzkleidung"
          href="/clothing-management/types"
          icon={Tags}
          count={hasStock ? types.length : undefined}
        />
        <AreaRow
          title="Standorte"
          description="Pools, Wäschekörbe und Spinde"
          href="/clothing-management/locations"
          icon={MapPin}
          count={locations?.length}
        />
        <AreaRow
          title="Historie"
          description="Welches Kleidungsstück wann wohin gewechselt ist"
          href="/clothing-management/history"
          icon={History}
        />
      </Sheet>

      <PageSubSection title="Bestand nach Typ">
        <RenderIf when={isLoading}>
          <ListSkeleton label="Übersicht wird geladen..." />
        </RenderIf>
        <RenderIf when={isError}>
          <ErrorState message="Bestandsübersicht konnte nicht geladen werden." />
        </RenderIf>
        <RenderIf when={hasStock && types.length === 0}>
          <EmptyState
            title="Es sind noch keine Kleidungstypen vorhanden."
            actions={
              <Button
                label="Kleidungstyp erstellen"
                variant="primary"
                href="/clothing-management/types/new"
              />
            }
          />
        </RenderIf>
        <RenderIf when={types.length > 0}>
          <StockSheet types={types} />
        </RenderIf>
      </PageSubSection>
    </PageSection>
  )
}

interface AreaRowProps {
  title: string
  description: string
  href: string
  icon: LucideIcon
  count?: number
}

function AreaRow({
  title,
  description,
  href,
  icon: AreaIcon,
  count,
}: AreaRowProps) {
  const LinkComponent = useLinkComponent()

  return (
    <LinkComponent
      href={href}
      className="text-primary hover:bg-muted flex min-h-20 items-center gap-4 px-4 py-3 no-underline"
    >
      <AreaIcon className="size-7 shrink-0" aria-hidden="true" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-heading text-2xl leading-tight font-bold">
          {title}
        </span>
        <span className="text-secondary text-sm">{description}</span>
      </span>
      <RenderIf when={count !== undefined}>
        <span className="font-heading text-3xl font-bold tabular-nums">
          {count}
        </span>
      </RenderIf>
      <ChevronRight className="size-6 shrink-0" aria-hidden="true" />
    </LinkComponent>
  )
}
