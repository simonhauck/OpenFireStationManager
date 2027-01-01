import { useParams } from "@tanstack/react-router"

import ClothingLocationForm from "#/clothing/components/shared/ClothingLocationForm"
import { useClothingLocationById } from "#/clothing/service/clothingLocationsQueries"
import ErrorState from "#/components/base/ErrorState"
import LoadingIndicator from "#/components/base/LoadingIndicator"
import PageFrame from "#/components/base/PageFrame"
import RoleGuard from "#/components/base/RoleGuard"

export default function EditClothingLocationPage() {
  return (
    <RoleGuard allowedRoles={["KLEIDERWART"]}>
      <EditClothingLocationPageContent />
    </RoleGuard>
  )
}

function EditClothingLocationPageContent() {
  const { clothingLocationId } = useParams({
    from: "/_authenticated/clothing-management/locations/$clothingLocationId/edit",
  })
  const numericLocationId = Number(clothingLocationId)

  const {
    data: location,
    isLoading,
    isError,
  } = useClothingLocationById(numericLocationId)

  if (!Number.isFinite(numericLocationId)) {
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

  return <ClothingLocationForm existingLocation={location} />
}
