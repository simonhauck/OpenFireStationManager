import { describe, expect, it } from "vitest"
import { destinationOf, managementLinksFor } from "./navigation"

describe("managementLinksFor", () => {
  it("offers nothing to a user without a role", () => {
    expect(managementLinksFor([])).toEqual([])
  })

  it("hides the admin settings from a Kleiderwart", () => {
    const titles = managementLinksFor(["KLEIDERWART"]).map(({ title }) => title)

    expect(titles).toContain("Kleidungsstücke")
    expect(titles).not.toContain("Admin Einstellungen")
  })

  it("offers every link to an admin", () => {
    const titles = managementLinksFor(["ADMIN"]).map(({ title }) => title)

    expect(titles).toContain("Kleidungsstücke")
    expect(titles).toContain("Admin Einstellungen")
  })
})

describe("destinationOf", () => {
  it("assigns a page and its subpages to one destination", () => {
    expect(destinationOf("/dashboard")).toBe("start")
    expect(destinationOf("/pool-clothing/checkout")).toBe("start")
    expect(destinationOf("/members")).toBe("management")
    expect(destinationOf("/clothing-management/items/42/edit")).toBe(
      "management",
    )
  })

  it("marks no destination on other pages", () => {
    expect(destinationOf("/")).toBeUndefined()
    expect(destinationOf("/impressum")).toBeUndefined()
    expect(destinationOf("/members-archive")).toBeUndefined()
  })
})
