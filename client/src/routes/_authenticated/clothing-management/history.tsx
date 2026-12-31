import { createFileRoute } from "@tanstack/react-router"

import ClothingHistoryPage from "#/clothing/components/history/ClothingHistoryPage"

export const Route = createFileRoute(
  "/_authenticated/clothing-management/history",
)({
  component: ClothingHistoryRoute,
})

function ClothingHistoryRoute() {
  return <ClothingHistoryPage />
}
