import { test } from "./capture"
import { AUTH_FILES } from "./environment"
import type { Station } from "./station"

/** Picture name and address. Add every new route here. */
const ADMIN_PAGES: Record<string, string | ((station: Station) => string)> = {
  dashboard: "/dashboard",
  "pool-clothing": "/pool-clothing",
  "clothing-management": "/clothing-management",
  history: "/clothing-management/history",
  items: "/clothing-management/items",
  "item-new": "/clothing-management/items/new",
  "item-batch": "/clothing-management/items/batch",
  "item-detail": ({ itemId }) => `/clothing-management/items/${itemId}`,
  "item-edit": ({ itemId }) => `/clothing-management/items/${itemId}/edit`,
  types: "/clothing-management/types",
  "type-new": "/clothing-management/types/new",
  "type-edit": ({ typeId }) => `/clothing-management/types/${typeId}/edit`,
  locations: "/clothing-management/locations",
  "location-new": "/clothing-management/locations/new",
  "location-batch": "/clothing-management/locations/batch",
  "location-detail": ({ poolId }) => `/clothing-management/locations/${poolId}`,
  "location-edit": ({ poolId }) =>
    `/clothing-management/locations/${poolId}/edit`,
  members: "/members",
  "member-new": "/members/new",
  "member-detail": ({ memberId }) => `/members/${memberId}`,
  "member-edit": ({ memberId }) => `/members/${memberId}/edit`,
  "admin-settings": "/admin/settings",
}

test.describe("as admin", () => {
  test.use({ storageState: AUTH_FILES.admin })

  for (const [name, address] of Object.entries(ADMIN_PAGES)) {
    test(name, async ({ page, station, capture }) => {
      await page.goto(typeof address === "string" ? address : address(station))
      await capture(name)
    })
  }
})

test.describe("as a user without roles", () => {
  test.use({ storageState: AUTH_FILES.user })

  test("user-dashboard", async ({ page, capture }) => {
    await page.goto("/dashboard")
    await capture("user-dashboard")
  })

  test("user-pool-clothing", async ({ page, capture }) => {
    await page.goto("/pool-clothing")
    await capture("user-pool-clothing")
  })
})

test.describe("signed out", () => {
  test("landing", async ({ page, capture }) => {
    await page.goto("/")
    await capture("landing")
  })

  test("login-error", async ({ page, capture }) => {
    await page.goto("/login?error")
    await capture("login-error")
  })

  test("impressum", async ({ page, capture }) => {
    await page.goto("/impressum")
    await capture("impressum")
  })
})
