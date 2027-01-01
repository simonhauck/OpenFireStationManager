import { describe, expect, it } from "vitest"
import type { UserRole } from "#/users/model/user.ts"
import { accountLinksFor, destinationOf, destinationsFor } from "./navigation"

describe("destinationsFor", () => {
  it.each<[string, UserRole[], string[]]>([
    ["a user without a role", [], ["Pool"]],
    ["a Kleiderwart", ["KLEIDERWART"], ["Pool", "Kleidung", "Mitglieder"]],
    ["an admin", ["ADMIN"], ["Pool", "Kleidung", "Mitglieder"]],
  ])("offers %s the allowed destinations", (_, roles, expected) => {
    expect(destinationsFor(roles).map(({ title }) => title)).toEqual(expected)
  })
})

describe("accountLinksFor", () => {
  it("offers the settings to admins only", () => {
    expect(accountLinksFor(["KLEIDERWART"])).toEqual([])
    expect(accountLinksFor(["ADMIN"]).map(({ href }) => href)).toEqual([
      "/admin/settings",
    ])
  })
})

describe("destinationOf", () => {
  it("assigns a page and its subpages to one destination", () => {
    expect(destinationOf("/dashboard")).toBe("pool")
    expect(destinationOf("/pool-clothing/checkout")).toBe("pool")
    expect(destinationOf("/clothing-management/items/42/edit")).toBe("clothing")
    expect(destinationOf("/members")).toBe("members")
  })

  it("marks no destination on other pages", () => {
    expect(destinationOf("/")).toBeUndefined()
    expect(destinationOf("/impressum")).toBeUndefined()
    expect(destinationOf("/admin/settings")).toBeUndefined()
    expect(destinationOf("/members-archive")).toBeUndefined()
  })
})
