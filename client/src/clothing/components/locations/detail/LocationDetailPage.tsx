import { Button } from "@astryxdesign/core/Button"
import type { TableSortState } from "@astryxdesign/core/Table"
import { useQuery } from "@tanstack/react-query"
import { useNavigate, useParams } from "@tanstack/react-router"
import { Pencil, Trash2 } from "lucide-react"
import { useState } from "react"

import MovementHistoryTable from "#/clothing/components/history/MovementHistoryTable"
import ClothingItemsTable, {
  type ClothingItemColumnKey,
} from "#/clothing/components/items/list/ClothingItemsTable"
import DeleteClothingLocationDialog from "#/clothing/components/locations/shared/DeleteClothingLocationDialog"
import { LOCATION_TYPE_LABELS } from "#/clothing/components/shared/clothingLocationLabel"
import type { ClothingLocation } from "#/clothing/model/clothingLocations"
import {
  getClothingLocationItemsQuery,
  useClothingLocationById,
} from "#/clothing/service/clothingLocationsQueries"
import DetailList, { DetailRow } from "#/components/base/DetailList"
import ErrorState from "#/components/base/ErrorState"
import FormattedDate from "#/components/base/FormattedDate"
import ListSkeleton from "#/components/base/ListSkeleton"
import LoadingIndicator from "#/components/base/LoadingIndicator"
import PageFrame from "#/components/base/PageFrame"
import PageSection from "#/components/base/PageSection"
import PageSubSection from "#/components/base/PageSubSection"
import RenderIf from "#/components/base/RenderIf"
import RoleGuard from "#/components/base/RoleGuard"
import { Panel } from "#/components/base/Sheet"
import MemberName from "#/members/components/shared/MemberName"

const LOCATION_ITEM_COLUMNS: ReadonlyArray<ClothingItemColumnKey> = [
  "type",
  "size",
  "createdAt",
  "manufacturerBarcode",
  "id",
]

const LOCATION_DEFAULT_SORT: TableSortState = [
  { sortKey: "type", direction: "ascending" },
  { sortKey: "size", direction: "ascending" },
]

export default function LocationDetailPage() {
  return (
    <RoleGuard allowedRoles={["KLEIDERWART"]}>
      <LocationDetailPageContent />
    </RoleGuard>
  )
}

function LocationDetailPageContent() {
  const { clothingLocationId } = useParams({
    from: "/_authenticated/clothing-management/locations/$clothingLocationId/",
  })
  const numericLocationId = Number(clothingLocationId)
  const hasValidId = Number.isFinite(numericLocationId)

  const {
    data: location,
    isLoading,
    isError,
  } = useClothingLocationById(numericLocationId)

  if (!hasValidId) {
    return (
      <PageFrame>
        <ErrorState message="Ungültige Standort-ID." />
      </PageFrame>
    )
  }

  if (isLoading) {
    return (
      <PageFrame>
        <LoadingIndicator label="Standort wird geladen..." />
      </PageFrame>
    )
  }

  if (isError || !location) {
    return (
      <PageFrame>
        <ErrorState message="Standort konnte nicht geladen werden." />
      </PageFrame>
    )
  }

  return <LocationDetailContent location={location} />
}

function LocationDetailContent({ location }: { location: ClothingLocation }) {
  const navigate = useNavigate()
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  return (
    <>
      <PageSection
        title={location.name}
        subtitle="Standort"
        buttons={
          <div className="flex flex-wrap gap-2">
            <Button
              label="Bearbeiten"
              icon={<Pencil className="size-4" />}
              variant="secondary"
              href={`/clothing-management/locations/${location.id}/edit`}
            />
            <Button
              label="Löschen"
              icon={<Trash2 className="size-4" />}
              variant="secondary"
              onClick={() => setIsDeleteDialogOpen(true)}
            />
          </div>
        }
      >
        <LocationDetailsSection location={location} />

        <LocationClothingSection locationId={location.id} />

        <LocationHistorySection locationId={location.id} />
      </PageSection>

      <DeleteClothingLocationDialog
        location={location}
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onDeleted={() => {
          void navigate({ to: "/clothing-management/locations" })
        }}
      />
    </>
  )
}

function LocationDetailsSection({ location }: { location: ClothingLocation }) {
  return (
    <PageSubSection title="Details">
      <Panel>
        <DetailList>
          <DetailRow label="Typ">
            {LOCATION_TYPE_LABELS[location.type]}
          </DetailRow>
          <DetailRow label="Mitglied">
            <MemberName memberId={location.memberId} />
          </DetailRow>
          <DetailRow label="Kommentar">{location.comment || "–"}</DetailRow>
          <DetailRow label="Nur Kleiderwart">
            {location.onlyVisibleForKleiderwart ? "Ja" : "Nein"}
          </DetailRow>
          <DetailRow label="Erstellt am">
            <FormattedDate value={location.metaData.createdAt} /> von{" "}
            {location.metaData.createdBy}
          </DetailRow>
          <DetailRow label="Zuletzt geändert am">
            <FormattedDate value={location.metaData.lastModifiedAt} /> von{" "}
            {location.metaData.lastModifiedBy}
          </DetailRow>
        </DetailList>
      </Panel>
    </PageSubSection>
  )
}

function LocationClothingSection({ locationId }: { locationId: number }) {
  const itemsQuery = useQuery(getClothingLocationItemsQuery(locationId))

  return (
    <PageSubSection
      title="Kleidung"
      subtitle="Kleidungsstücke an diesem Standort"
    >
      <RenderIf when={itemsQuery.isLoading}>
        <ListSkeleton label="Kleidung wird geladen..." />
      </RenderIf>

      <RenderIf when={itemsQuery.isError}>
        <ErrorState message="Kleidung konnte nicht geladen werden." />
      </RenderIf>

      <RenderIf when={itemsQuery.data !== undefined}>
        <ClothingItemsTable
          items={itemsQuery.data ?? []}
          columnKeys={LOCATION_ITEM_COLUMNS}
          searchLabel="Kleidung durchsuchen"
          emptyStateTitle="Keine Kleidung an diesem Standort."
          defaultSort={LOCATION_DEFAULT_SORT}
        />
      </RenderIf>
    </PageSubSection>
  )
}

function LocationHistorySection({ locationId }: { locationId: number }) {
  return (
    <PageSubSection
      title="Historie"
      subtitle="Zu- und Abgänge seit Beginn der Aufzeichnung"
    >
      <MovementHistoryTable
        filter={{ locationId }}
        emptyStateTitle="Keine Zu- oder Abgänge erfasst."
      />
    </PageSubSection>
  )
}
