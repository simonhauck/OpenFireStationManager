import { createFileRoute } from "@tanstack/react-router"

import ClothingHistoryPage from "#/clothing/components/history/ClothingHistoryPage"
import { parseHistoryFilter } from "#/clothing/components/history/historyFilter"

export const Route = createFileRoute(
  "/_authenticated/clothing-management/history",
)({
  component: ClothingHistoryRoute,
  validateSearch: parseHistoryFilter,
})

function ClothingHistoryRoute() {
  const filter = Route.useSearch()
  const navigate = Route.useNavigate()

  return (
    <ClothingHistoryPage
      filter={filter}
      onFilterChange={(changes) => {
        void navigate({
          search: (previous) => ({ ...previous, ...changes }),
          replace: true,
        })
      }}
    />
  )
}
