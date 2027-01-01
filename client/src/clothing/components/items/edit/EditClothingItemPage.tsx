import { useParams } from "@tanstack/react-router"

import ClothingItemForm from "#/clothing/components/shared/ClothingItemForm"
import { useClothingItemById } from "#/clothing/service/clothingItemsQueries"
import ErrorState from "#/components/base/ErrorState"
import LoadingIndicator from "#/components/base/LoadingIndicator"
import PageFrame from "#/components/base/PageFrame"

export default function EditClothingItemPage() {
  const { clothingItemId } = useParams({
    from: "/_authenticated/clothing-management/items/$clothingItemId/edit",
  })
  const numericClothingItemId = Number(clothingItemId)

  const {
    data: resolvedItem,
    isLoading,
    isError,
  } = useClothingItemById(numericClothingItemId)

  if (!Number.isFinite(numericClothingItemId)) {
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

  return <ClothingItemForm existingItem={resolvedItem.clothingItem} />
}
