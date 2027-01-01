import { describe, expect, it } from "vitest"
import { countLabel } from "./countLabel"

describe("countLabel", () => {
  it("uses the singular noun for exactly one", () => {
    expect(countLabel(1, "Standort", "Standorte")).toBe("1 Standort")
  })

  it("uses the plural noun for any other count", () => {
    expect(countLabel(0, "Kleidungsstück", "Kleidungsstücke")).toBe(
      "0 Kleidungsstücke",
    )
    expect(countLabel(2, "Standort", "Standorte")).toBe("2 Standorte")
  })
})
