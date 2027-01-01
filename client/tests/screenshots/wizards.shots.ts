import type { Page } from "@playwright/test"
import { CheckoutPage } from "../pages/CheckoutPage"
import { InventoryReconciliationPage } from "../pages/InventoryReconciliationPage"
import { RelocationPage } from "../pages/RelocationPage"
import { ReturnPage } from "../pages/ReturnPage"
import { test } from "./capture"
import { AUTH_FILES } from "./environment"

// Nothing is submitted: all pictures of a run share the same sample data.
test.use({ storageState: AUTH_FILES.admin })

test("checkout", async ({ page, station, capture }) => {
  const checkout = new CheckoutPage(page)
  await checkout.goto()
  await capture("checkout-1-locker")

  await checkout.selectPersonalLocation(station.lockerName)
  await scan(page, station.poolBarcodes[0], station.lockerBarcodes[0])
  await capture("checkout-2-swap")

  await checkout.clickWeiter()
  await capture("checkout-3-laundry")

  await page.getByText(station.laundryName, { exact: true }).first().click()
  await capture("checkout-4-review")
})

test("return", async ({ page, station, capture }) => {
  const returnPage = new ReturnPage(page)
  await returnPage.goto("WAESCHE")
  await capture("return-1-empty")

  await scan(page, station.lockerBarcodes[0])
  await capture("return-1-scanned")

  await returnPage.weiterButton().click()
  await capture("return-2-laundry")

  await returnPage.tileGridItem(station.laundryName).click()
  await capture("return-3-review")
})

test("relocation", async ({ page, station, capture }) => {
  const relocation = new RelocationPage(page)
  await relocation.goto()
  await capture("relocation-1-target")

  await relocation.selectTargetLocation(station.poolName)
  await scan(page, station.lockerBarcodes[0])
  await capture("relocation-2-scan")

  await relocation.clickWeiter()
  await capture("relocation-3-review")
})

test("inventory", async ({ page, station, capture }) => {
  const inventory = new InventoryReconciliationPage(page)
  await inventory.goto()
  await capture("inventory-1-location")

  await inventory.selectLocation(station.lockerName)
  await scan(page, station.lockerBarcodes[0], station.poolBarcodes[0])
  await capture("inventory-2-scan")

  await inventory.clickWeiter()
  await capture("inventory-3-review")
})

/** Waits for the scanner first, and for the lookup of each piece afterwards. */
async function scan(page: Page, ...barcodes: string[]) {
  await page.getByText(/^Scanner bereit/).waitFor()
  for (const barcode of barcodes) {
    const lookup = page.waitForResponse((response) =>
      response.url().includes(barcode),
    )
    await page.keyboard.type(barcode)
    await page.keyboard.press("Enter")
    await lookup
  }
}
