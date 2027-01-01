import { expect, test } from "@playwright/test"
import { ThemeSwitch } from "../pages/ThemeSwitch"

test.use({ storageState: "playwright/.auth/user.json", colorScheme: "light" })

test("switches to the dark design and keeps it after a reload", async ({
  page,
}) => {
  const themeSwitch = new ThemeSwitch(page)
  const root = page.locator("html")
  await page.goto("/dashboard")
  await expect(root).toHaveCSS("color-scheme", "light")

  await themeSwitch.toDark().click()
  await expect(root).toHaveCSS("color-scheme", "dark")

  await page.reload()
  await expect(themeSwitch.toLight()).toBeVisible()
  await expect(root).toHaveCSS("color-scheme", "dark")
})
