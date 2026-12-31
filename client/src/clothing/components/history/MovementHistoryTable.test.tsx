/** @vitest-environment jsdom */
import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, fireEvent, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"

import type { ClothingMovement } from "#/clothing/model/clothingMovements"
import { getClothingMovementsQuery } from "#/clothing/service/clothingMovementsQueries"
import { getAllMembersQuery } from "#/members/service/memberQueries"
import {
  createTestQueryClient,
  renderWithQueryClient,
  testMetaData,
} from "#/test/renderWithQueryClient"
import MovementHistoryTable from "./MovementHistoryTable"

afterEach(cleanup)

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
  const queryClient = createTestQueryClient()
  queryClient.setQueryData(getAllMembersQuery().queryKey, [
    { id: 5, name: "Hans Müller", metaData: testMetaData },
  ])
  queryClient.setQueryData(
    getClothingMovementsQuery({ page: 1, size: 25 }).queryKey,
    { items: movements, page: 1, size: 25, totalItems: movements.length },
  )

  renderWithQueryClient(queryClient, <MovementHistoryTable {...props} />)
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

  it("starts on the first page again when the filter changes", () => {
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(getAllMembersQuery().queryKey, [])
    const addPage = (page: number, itemId: number, performedBy: string) =>
      queryClient.setQueryData(
        getClothingMovementsQuery({ page, size: 25, itemId }).queryKey,
        {
          items: [{ ...checkout, performedBy }],
          page,
          size: 25,
          totalItems: 50,
        },
      )
    addPage(1, 1, "item 1, page 1")
    addPage(2, 1, "item 1, page 2")
    addPage(1, 2, "item 2, page 1")

    const { rerender } = renderWithQueryClient(
      queryClient,
      <MovementHistoryTable filter={{ itemId: 1 }} />,
    )
    fireEvent.click(screen.getByRole("button", { name: /next page/i }))
    expect(screen.getByText("item 1, page 2")).not.toBeNull()

    rerender(
      <QueryClientProvider client={queryClient}>
        <MovementHistoryTable filter={{ itemId: 2 }} />
      </QueryClientProvider>,
    )
    expect(screen.getByText("item 2, page 1")).not.toBeNull()
  })
})
