import { expect, test } from "@playwright/test"
import { ParentLink } from "../pages/ParentLink"

test.use({ storageState: "playwright/.auth/admin.json" })

test("leads from a page back to the list it belongs to", async ({ page }) => {
  const parentLink = new ParentLink(page)
  await page.goto("/members/new")

  await parentLink.link("Mitglieder").click()

  await expect(page).toHaveURL(/\/members$/)
})
