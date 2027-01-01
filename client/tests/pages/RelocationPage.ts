import type { Page } from "@playwright/test"
import { clothingItemRow } from "./clothingItemRow"

export class RelocationPage {
  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto("/pool-clothing/relocation")
  }

  // ─── Step 1: Ziel wählen ────────────────────────────────────────────────────

  /** Opens the location selector and picks the option matching `name`. */
  async selectTargetLocation(name: string) {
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

  /** The list entry for a scanned item (matched by type and size). */
  scannedItem(typeName: string, size: string) {
    return clothingItemRow(this.page, typeName, size)
  }

  async clickWeiter() {
    await this.page.getByRole("button", { name: "Weiter", exact: true }).click()
  }

  // ─── Step 3: Überprüfen ─────────────────────────────────────────────────────

  async submitRelocation() {
    await this.page.getByRole("button", { name: "Bestätigen" }).click()
  }

  // ─── Step 4: Success ────────────────────────────────────────────────────────

  question(text: string) {
    return this.page.getByRole("heading", { name: text, level: 1 })
  }

  successHeading() {
    return this.page.getByText("Umlagerung abgeschlossen")
  }

  navigateToOverviewButton() {
    return this.page.getByRole("button", { name: "Zur Übersicht" })
  }
}
