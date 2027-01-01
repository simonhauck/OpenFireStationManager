import type { Page } from "@playwright/test"
import { clothingItemRow } from "./clothingItemRow"

export class CheckoutPage {
  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto("/pool-clothing/checkout")
  }

  // ─── Step 1: Spind wählen ───────────────────────────────────────────────────

  /** Opens the PERSONAL location selector and picks the option matching `name`. */
  async selectPersonalLocation(name: string) {
    await this.page
      .getByRole("button", { name: "Spind Spind auswählen...", exact: true })
      .click()
    await this.page.getByPlaceholder("Spind suchen...").fill(name)
    await this.page.getByRole("option", { name }).click()
  }

  // ─── Step 2: Kleidung scannen (Ausgabe / Rückgabe) ──────────────────────────

  async scanBarcode(barcode: string) {
    await this.page.keyboard.type(barcode)
    await this.page.keyboard.press("Enter")
  }

  /** The left column: items that will be issued (taken). */
  ausgabeColumn() {
    return this.page.getByRole("region", { name: "Ausgabe" })
  }

  /** The right column: locker contents and selected returns. */
  rueckgabeColumn() {
    return this.page.getByRole("region", { name: "Rückgabe" })
  }

  /** A piece in the Ausgabe list, matched by type and size. */
  ausgabeRow(typeName: string, size: string) {
    return clothingItemRow(this.page, typeName, size, this.ausgabeColumn())
  }

  /** A piece in the Rückgabe list of the review. */
  rueckgabeRow(typeName: string, size: string) {
    return clothingItemRow(this.page, typeName, size, this.rueckgabeColumn())
  }

  /** The checkbox for a row in the Rückgabe column, matched by type+size label. */
  rueckgabeCheckbox(label: string) {
    return this.rueckgabeColumn().getByRole("checkbox", { name: label })
  }

  /** The trigger for the "where do I find the barcode?" dialog. */
  barcodeGalleryButton() {
    return this.page.getByRole("button", { name: "Wo finde ich den Barcode?" })
  }

  /** The "where do I find the barcode?" dialog. */
  barcodeGallery() {
    return this.page.getByRole("dialog")
  }

  async openBarcodeGallery() {
    await this.barcodeGalleryButton().click()
  }

  async clickWeiter() {
    await this.page.getByRole("button", { name: "Weiter", exact: true }).click()
  }

  // ─── Step 4: Überprüfen ─────────────────────────────────────────────────────

  question(text: string) {
    return this.page.getByRole("heading", { name: text, level: 1 })
  }

  async submitCheckout() {
    await this.page.getByRole("button", { name: "Bestätigen" }).click()
  }

  // ─── Step 5: Success ────────────────────────────────────────────────────────

  successHeading() {
    return this.page.getByText("Vorgang abgeschlossen")
  }

  navigateToOverviewButton() {
    return this.page.getByRole("button", { name: "Zur Übersicht" })
  }
}
