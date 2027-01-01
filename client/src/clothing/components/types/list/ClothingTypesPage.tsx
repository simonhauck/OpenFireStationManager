import { Button } from "@astryxdesign/core/Button"
import { Plus } from "lucide-react"
import ClothingTypesTable from "#/clothing/components/types/list/ClothingTypesTable"
import { useClothingTypes } from "#/clothing/service/clothingTypesQueries"
import ErrorState from "#/components/base/ErrorState"
import ListSkeleton from "#/components/base/ListSkeleton"
import PageSection from "#/components/base/PageSection"
import RenderIf from "#/components/base/RenderIf"
import RoleGuard from "#/components/base/RoleGuard"

export default function ClothingTypesPage() {
  return (
    <RoleGuard allowedRoles={["KLEIDERWART"]}>
      <ClothingTypesPageContent />
    </RoleGuard>
  )
}

function ClothingTypesPageContent() {
  const { data: clothingTypes, isLoading, isError } = useClothingTypes()
  const canRenderTable = clothingTypes !== undefined

  return (
    <PageSection
      title="Kleidungstypen"
      buttons={
        <Button
          label="Kleidungstyp erstellen"
          variant="primary"
          size="lg"
          icon={<Plus className="size-5" />}
          href="/clothing-management/types/new"
        />
      }
    >
      <RenderIf when={isLoading}>
        <ListSkeleton label="Kleidungstypen werden geladen..." />
      </RenderIf>

      <RenderIf when={isError}>
        <ErrorState message="Kleidungstypen konnten nicht geladen werden." />
      </RenderIf>

      <RenderIf when={canRenderTable}>
        <ClothingTypesTable types={clothingTypes ?? []} />
      </RenderIf>
    </PageSection>
  )
}
