import { createFileRoute } from "@tanstack/react-router"
import { requireFreshSession } from "#/api/session"
import ReturnPage from "#/clothing/return/components/ReturnPage"

export const Route = createFileRoute("/_authenticated/pool-clothing/return")({
  beforeLoad: requireFreshSession,
  component: ReturnRoute,
  validateSearch: (
    search: Record<string, unknown>,
  ): { returnTarget: "WAESCHE" | "POOL" } => ({
    returnTarget:
      (search.returnTarget as "WAESCHE" | "POOL" | undefined) ?? "WAESCHE",
  }),
})

function ReturnRoute() {
  const { returnTarget } = Route.useSearch()
  return <ReturnPage returnTarget={returnTarget} />
}
