import { Button } from "@astryxdesign/core/Button"
import { useNavigate, useParams } from "@tanstack/react-router"
import { Pencil, Trash2 } from "lucide-react"
import { useState } from "react"

import ItemHistorySection from "#/clothing/components/items/detail/ItemHistorySection"
import DeleteClothingItemDialog from "#/clothing/components/items/shared/DeleteClothingItemDialog"
import LocationName from "#/clothing/components/shared/LocationName"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import { useClothingItemById } from "#/clothing/service/clothingItemsQueries"
import DetailList, { DetailRow } from "#/components/base/DetailList"
import ErrorState from "#/components/base/ErrorState"
import FormattedDate from "#/components/base/FormattedDate"
import LoadingIndicator from "#/components/base/LoadingIndicator"
import PageFrame from "#/components/base/PageFrame"
import PageSection from "#/components/base/PageSection"
import PageSubSection from "#/components/base/PageSubSection"
import RoleGuard from "#/components/base/RoleGuard"
import { Panel } from "#/components/base/Sheet"
import MemberName from "#/members/components/shared/MemberName"

export default function ItemDetailPage() {
  return (
    <RoleGuard allowedRoles={["KLEIDERWART"]}>
      <ItemDetailPageContent />
    </RoleGuard>
  )
}

function ItemDetailPageContent() {
  const { clothingItemId } = useParams({
    from: "/_authenticated/clothing-management/items/$clothingItemId/",
  })
  const numericItemId = Number(clothingItemId)

  const {
    data: resolvedItem,
    isLoading,
    isError,
  } = useClothingItemById(numericItemId)

  if (!Number.isFinite(numericItemId)) {
    return (
      <PageFrame>
        <ErrorState message="Ungültige Kleidungsstück-ID." />
      </PageFrame>
    )
  }

  if (isLoading) {
    return (
      <PageFrame>
        <LoadingIndicator label="Kleidungsstück wird geladen..." />
      </PageFrame>
    )
  }

  if (isError || !resolvedItem) {
    return (
      <PageFrame>
        <ErrorState message="Kleidungsstück konnte nicht geladen werden." />
      </PageFrame>
    )
  }

  return <ItemDetailContent resolvedItem={resolvedItem} />
}

interface ItemDetailProps {
  resolvedItem: ResolvedClothingItem
}

function ItemDetailContent({ resolvedItem }: ItemDetailProps) {
  const navigate = useNavigate()
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const { clothingItem, clothingType } = resolvedItem

  return (
    <>
      <PageSection
        title={`${clothingType.name} · ${clothingItem.size}`}
        subtitle="Kleidungsstück"
        buttons={
          <>
            <Button
              label="Bearbeiten"
              icon={<Pencil className="size-4" />}
              variant="secondary"
              href={`/clothing-management/items/${clothingItem.id}/edit`}
            />
            <Button
              label="Löschen"
              icon={<Trash2 className="size-4" />}
              variant="secondary"
              onClick={() => setIsDeleteDialogOpen(true)}
            />
          </>
        }
      >
        <ItemDetailsSection resolvedItem={resolvedItem} />

        <ItemHistorySection item={clothingItem} />
      </PageSection>

      <DeleteClothingItemDialog
        itemId={clothingItem.id}
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onDeleted={() => {
          void navigate({ to: "/clothing-management/items" })
        }}
      />
    </>
  )
}

function ItemDetailsSection({ resolvedItem }: ItemDetailProps) {
  const { clothingItem, clothingType, location } = resolvedItem
  const { metaData } = clothingItem

  return (
    <PageSubSection title="Details">
      <Panel>
        <DetailList>
          <DetailRow label="Typ">{clothingType.name}</DetailRow>
          <DetailRow label="Größe">{clothingItem.size}</DetailRow>
          <DetailRow label="Barcode">{clothingItem.barcode || "–"}</DetailRow>
          <DetailRow label="Hersteller-Barcode">
            {clothingItem.manufacturerBarcode || "–"}
          </DetailRow>
          <DetailRow label="Standort">
            <LocationName locationId={location?.id} name={location?.name} />
          </DetailRow>
          <DetailRow label="Mitglied">
            <MemberName memberId={location?.memberId} />
          </DetailRow>
          <DetailRow label="Erstellt am">
            <FormattedDate value={metaData.createdAt} /> von{" "}
            {metaData.createdBy}
          </DetailRow>
          <DetailRow label="Zuletzt geändert am">
            <FormattedDate value={metaData.lastModifiedAt} /> von{" "}
            {metaData.lastModifiedBy}
          </DetailRow>
        </DetailList>
      </Panel>
    </PageSubSection>
  )
}
