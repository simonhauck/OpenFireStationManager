import { randomUUID } from "node:crypto"
import { expect, test } from "@playwright/test"
import { seedCheckoutScenario } from "../api/seeding"
import { ClothingHistoryPage } from "../pages/ClothingHistoryPage"

test.use({ storageState: "playwright/.auth/kleiderwart.json" })

test.describe("Clothing history", () => {
  test("shows a recorded movement in the overall history", async ({
    page,
    request,
  }) => {
    const { type, item, poolLocation } = await seedCheckoutScenario(
      request,
      randomUUID().slice(0, 8),
    )
    const historyPage = new ClothingHistoryPage(page)

    await historyPage.gotoFromClothingManagement()

    await expect(page).toHaveURL(/\/clothing-management\/history$/)
    await expect(historyPage.heading()).toBeVisible()
    const cells = historyPage.movementRow(item.barcode ?? "").getByRole("cell")
    await expect(cells).toHaveText([
      /^\d{2}\.\d{2}\.\d{4}, \d{2}:\d{2}$/,
      `${type.name} · 52 · ${item.barcode}`,
      "Kein Standort",
      poolLocation.name,
      "Erstzuordnung",
      process.env.E2E_KLEIDERWART_USERNAME ?? "",
    ])
  })

  test("filters the history and keeps the filters after a reload", async ({
    page,
    request,
  }) => {
    const { item } = await seedCheckoutScenario(
      request,
      randomUUID().slice(0, 8),
    )
    const barcode = item.barcode ?? ""
    const historyPage = new ClothingHistoryPage(page)

    await historyPage.gotoFromClothingManagement()
    await historyPage.search(barcode)
    await historyPage.selectReason("Erstzuordnung")

    await expect(page).toHaveURL(/reason=INITIAL_PLACEMENT/)
    await expect(historyPage.dataRows()).toHaveCount(1)
    await expect(historyPage.movementRow(barcode)).toBeVisible()

    await page.reload()

    await expect(historyPage.searchField()).toHaveValue(barcode)
    await expect(historyPage.dataRows()).toHaveCount(1)

    await historyPage.selectReason("Ausgabe")
    await expect(historyPage.emptyState()).toBeVisible()
  })
})
