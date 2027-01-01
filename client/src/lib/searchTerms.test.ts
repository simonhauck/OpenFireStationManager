import { describe, expect, it } from "vitest"
import { matchesSearch } from "./searchTerms"

describe("matchesSearch", () => {
  const texts = ["Einsatzjacke", "52", undefined, "Spind 07"]

  it("matches everything without a search", () => {
    expect(matchesSearch("", texts)).toBe(true)
    expect(matchesSearch(" , ", texts)).toBe(true)
  })

  it("ignores case", () => {
    expect(matchesSearch("JACKE", texts)).toBe(true)
  })

  it("requires every comma-separated term", () => {
    expect(matchesSearch("jacke, 52", texts)).toBe(true)
    expect(matchesSearch("jacke, 54", texts)).toBe(false)
  })
})
