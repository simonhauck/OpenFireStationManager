/** @vitest-environment jsdom */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"

import { meQuery } from "#/api/auth.queries"
import type { ClothingMovement } from "#/clothing/model/clothingMovements"
import { getClothingMovementsQuery } from "#/clothing/service/clothingMovementsQueries"
import { getAllMembersQuery } from "#/members/service/memberQueries"
import MovementHistoryTable from "./MovementHistoryTable"

afterEach(cleanup)

const metaData = {
  createdAt: "2026-01-01T00:00:00Z",
  createdBy: "System",
  lastModifiedAt: "2026-01-01T00:00:00Z",
  lastModifiedBy: "System",
}

const checkout: ClothingMovement = {
  id: 2,
  performedAt: new Date(2026, 11, 14, 18, 42).toISOString(),
  performedBy: "tablet-halle",
  reason: "CHECKOUT",
  item: { id: 42, typeName: "Einsatzjacke", size: "52", barcode: "100234" },
  from: { name: "Pool Halle", locationId: 1 },
  to: { name: "Spind 12", locationId: 7, memberId: 5 },
}

function renderTable(
  movements: ClothingMovement[],
  props: { showItem?: boolean } = {},
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: Number.POSITIVE_INFINITY } },
  })
  queryClient.setQueryData(meQuery().queryKey, {
    authenticated: true,
    user: {
      username: "test-user",
      firstName: "Test",
      lastName: "User",
      roles: ["KLEIDERWART"],
      enabled: true,
      id: 1,
      metaData,
    },
  })
  queryClient.setQueryData(getAllMembersQuery().queryKey, [
    { id: 5, name: "Hans Müller", metaData },
  ])
  queryClient.setQueryData(
    getClothingMovementsQuery({ page: 1, size: 25 }).queryKey,
    { items: movements, page: 1, size: 25, totalItems: movements.length },
  )

  render(
    <QueryClientProvider client={queryClient}>
      <MovementHistoryTable {...props} />
    </QueryClientProvider>,
  )
}

function cellsOfFirstRow() {
  return within(screen.getAllByRole("row")[1])
    .getAllByRole("cell")
    .map((cell) => cell.textContent)
}

describe("MovementHistoryTable", () => {
  it("shows what moved from where to where, when, why and by whom", () => {
    renderTable([checkout])

    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toEqual([
      "Zeitpunkt",
      "Kleidungsstück",
      "Von",
      "Nach",
      "Vorgang",
      "Erfasst von",
    ])
    expect(cellsOfFirstRow()).toEqual([
      "14.12.2026, 18:42",
      "Einsatzjacke · 52 · 100234",
      "Pool Halle",
      "Spind 12 (Hans Müller)",
      "Ausgabe",
      "tablet-halle",
    ])
    expect(
      screen.getByRole("link", { name: "Spind 12" }).getAttribute("href"),
    ).toBe("/clothing-management/locations/7")
    expect(
      screen.getByRole("link", { name: "Hans Müller" }).getAttribute("href"),
    ).toBe("/members/5")
  })

  it("shows a deleted Standort without a link and a missing side as Kein Standort", () => {
    renderTable([
      {
        ...checkout,
        reason: "LOCATION_DELETED",
        from: { name: "Spind 3" },
        to: undefined,
      },
    ])

    expect(cellsOfFirstRow().slice(2, 5)).toEqual([
      "Spind 3",
      "Kein Standort",
      "Standort gelöscht",
    ])
    expect(screen.queryByRole("link", { name: "Spind 3" })).toBeNull()
  })

  it("can leave out the item column", () => {
    renderTable([checkout], { showItem: false })

    expect(
      screen.queryByRole("columnheader", { name: "Kleidungsstück" }),
    ).toBeNull()
  })

  it("shows an empty state without movements", () => {
    renderTable([])

    expect(screen.getByText("Keine Einträge gefunden.")).not.toBeNull()
  })
})
