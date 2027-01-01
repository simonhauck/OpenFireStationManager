import { describe, expect, it } from "vitest"
import { arrangeSizes } from "./sizeGrid"

function stock(counts: Record<string, number>) {
  return Object.entries(counts).map(([size, count]) => ({ size, count }))
}

describe("arrangeSizes", () => {
  it("arranges two-part sizes by letter and number", () => {
    const { grid, others } = arrangeSizes(
      stock({ "M-0": 1, "M-2": 9, "L-1": 0, "L-2": 11 }),
    )

    expect(grid).toEqual({
      columns: [0, 1, 2],
      rows: [
        {
          letter: "M",
          cells: [
            { size: "M-0", count: 1 },
            undefined,
            { size: "M-2", count: 9 },
          ],
        },
        {
          letter: "L",
          cells: [
            undefined,
            { size: "L-1", count: 0 },
            { size: "L-2", count: 11 },
          ],
        },
      ],
    })
    expect(others).toEqual([])
  })

  it("orders the columns by value", () => {
    const { grid } = arrangeSizes(stock({ "M-10": 1, "M-9": 1 }))

    expect(grid?.columns).toEqual([9, 10])
  })

  it("keeps special and unknown sizes outside the grid", () => {
    const { grid, others } = arrangeSizes(
      stock({ "M SOGR-7cm Arm": 1, "M-1": 2, "M-2": 1, "2XL-1": 1, "?": 1 }),
    )

    expect(grid?.rows.map(({ letter }) => letter)).toEqual(["M", "2XL"])
    expect(others.map(({ size }) => size)).toEqual(["M SOGR-7cm Arm", "?"])
  })

  it("counts different spellings of a size together", () => {
    const { grid } = arrangeSizes(stock({ "l-1": 2, "L-1": 3, "L-2": 1 }))

    expect(grid?.rows[0]?.cells[0]).toEqual({ size: "L-1", count: 5 })
  })

  it.each([
    ["numbers", { "48": 1, "50": 2 }],
    ["letters", { S: 1, M: 2, "L-1": 1, "L-2": 1 }],
    ["a single number after the dash", { "M-1": 1, "L-1": 2 }],
  ])("uses no grid for %s", (_, counts) => {
    const sizes = stock(counts)

    expect(arrangeSizes(sizes)).toEqual({ others: sizes })
  })
})
