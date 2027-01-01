import { describe, expect, it } from "vitest"
import { parentPage } from "./parentPage"

describe("parentPage", () => {
  it("has no parent for the main pages", () => {
    expect(parentPage("/")).toBeUndefined()
    expect(parentPage("/dashboard")).toBeUndefined()
    expect(parentPage("/members")).toBeUndefined()
    expect(parentPage("/members/")).toBeUndefined()
    expect(parentPage("/clothing-management")).toBeUndefined()
  })

  it("leads from a list to its overview", () => {
    expect(parentPage("/clothing-management/types")).toEqual({
      label: "Klamotten Management",
      href: "/clothing-management",
    })
  })

  it("leads from a form or detail page to its list", () => {
    const list = { label: "Mitglieder", href: "/members" }

    expect(parentPage("/members/new")).toEqual(list)
    expect(parentPage("/members/42")).toEqual(list)
  })

  it("skips the detail page, whose segment is only an ID", () => {
    expect(parentPage("/clothing-management/items/42/edit")).toEqual({
      label: "Kleidungsstücke",
      href: "/clothing-management/items",
    })
  })

  it("ignores pages without a list above them", () => {
    expect(parentPage("/admin/settings")).toBeUndefined()
  })
})
