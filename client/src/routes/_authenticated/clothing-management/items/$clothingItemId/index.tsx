import { createFileRoute } from "@tanstack/react-router"

import ItemDetailPage from "#/clothing/components/items/detail/ItemDetailPage"

export const Route = createFileRoute(
  "/_authenticated/clothing-management/items/$clothingItemId/",
)({
  component: ItemDetailRoute,
})

function ItemDetailRoute() {
  return <ItemDetailPage />
}
