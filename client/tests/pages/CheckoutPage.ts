import type { Page } from "@playwright/test"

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
    return this.page.getByTestId("checkout-ausgabe")
  }

  /** The right column: locker contents and selected returns. */
  rueckgabeColumn() {
    return this.page.getByTestId("checkout-rueckgabe")
  }

  /** The row for a take item in the Ausgabe column, matched by type+size label. */
  ausgabeRow(label: string) {
    return this.ausgabeColumn()
      .locator(".rounded-lg.border")
      .filter({ hasText: label })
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
    await this.page.getByRole("button", { name: "Weiter →" }).click()
  }

  // ─── Step 4: Überprüfen ─────────────────────────────────────────────────────

  async submitCheckout() {
    // Exact: the wizard's "Zu Schritt 5: Bestätigen" step is a button too.
    await this.page
      .getByRole("button", { name: "Bestätigen", exact: true })
      .click()
  }

  // ─── Step 5: Success ────────────────────────────────────────────────────────

  successHeading() {
    return this.page.getByText("Vorgang abgeschlossen")
  }

  navigateToOverviewButton() {
    return this.page.getByRole("button", { name: "Zur Übersicht" })
  }
}
