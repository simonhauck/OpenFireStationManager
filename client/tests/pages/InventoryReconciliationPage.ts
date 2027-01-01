import type { Page } from "@playwright/test"
import { clothingItemRow } from "./clothingItemRow"

export class InventoryReconciliationPage {
  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto("/pool-clothing/inventory-reconciliation")
  }

  // ─── Step 1: Standort wählen ────────────────────────────────────────────────

  async selectLocation(name: string) {
    await this.page
      .getByRole("button", {
        name: "Standort Standort auswählen...",
        exact: true,
      })
      .click()
    await this.page.getByPlaceholder("Standort suchen...").fill(name)
    await this.page.getByRole("option", { name, exact: false }).first().click()
  }

  // ─── Step 2: Kleidung scannen ───────────────────────────────────────────────

  async scanBarcode(barcode: string) {
    await this.page.keyboard.type(barcode)
    await this.page.keyboard.press("Enter")
  }

  scannedItem(typeName: string, size: string) {
    return clothingItemRow(this.page, typeName, size)
  }

  async clickWeiter() {
    await this.page.getByRole("button", { name: "Weiter", exact: true }).click()
  }

  // ─── Step 3: Differenzen & Bestätigen ───────────────────────────────────────

  diffSection(title: string) {
    return this.page.getByRole("region", { name: title })
  }

  diffItem(section: string, typeName: string, size: string) {
    return clothingItemRow(this.page, typeName, size, this.diffSection(section))
  }

  async submitReconciliation() {
    await this.page.getByRole("button", { name: "Bestätigen" }).click()
  }

  // ─── Step 4: Success ────────────────────────────────────────────────────────

  question(text: string) {
    return this.page.getByRole("heading", { name: text, level: 1 })
  }

  successHeading() {
    return this.page.getByText("Inventarisierung abgeschlossen")
  }

  navigateToOverviewButton() {
    return this.page.getByRole("button", { name: "Zur Übersicht" })
  }
}
