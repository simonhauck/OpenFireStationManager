import { describe, expect, it } from "vitest"

import { parseHistoryFilter, toMovementFilter } from "./historyFilter"

describe("parseHistoryFilter", () => {
  it("keeps valid filters", () => {
    const search = {
      q: "Einsatzjacke",
      reason: "CHECKOUT",
      locationId: 7,
      from: "2026-12-01",
      to: "2026-12-14",
    }

    expect(parseHistoryFilter(search)).toEqual(search)
  })

  it("reads a numeric search term as text", () => {
    expect(parseHistoryFilter({ q: 100234 })).toEqual({ q: "100234" })
  })

  it("does not take inherited object keys for a reason", () => {
    expect(parseHistoryFilter({ reason: "toString" })).toEqual({})
  })

  it("drops empty, unknown and invalid values", () => {
    expect(
      parseHistoryFilter({
        q: "",
        reason: "NONSENSE",
        locationId: "abc",
        from: "2026-02-30",
        to: 12,
        other: "x",
      }),
    ).toEqual({})
  })
})

describe("toMovementFilter", () => {
  it("covers the whole last day in the user's local time", () => {
    const filter = toMovementFilter({ from: "2026-12-01", to: "2026-12-14" })

    expect(filter).toEqual({
      from: new Date(2026, 11, 1, 0, 0).toISOString(),
      to: new Date(2026, 11, 15, 0, 0).toISOString(),
    })
  })

  it("passes the other filters on and leaves out absent ones", () => {
    expect(
      toMovementFilter({ q: "52", reason: "RETURN", locationId: 7 }),
    ).toEqual({ q: "52", reason: "RETURN", locationId: 7 })
    expect(toMovementFilter({})).toEqual({})
  })
})
