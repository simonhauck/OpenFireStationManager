import type { Page } from "@playwright/test"

export class ClothingHistoryPage {
  constructor(private readonly page: Page) {}

  async gotoFromClothingManagement() {
    await this.page.goto("/clothing-management")
    await this.page.getByRole("link", { name: "Historie" }).click()
  }

  async search(text: string) {
    await this.page.getByRole("textbox", { name: "Kleidungsstück" }).fill(text)
  }

  searchField() {
    return this.page.getByRole("textbox", { name: "Kleidungsstück" })
  }

  async selectReason(label: string) {
    await this.page.getByRole("combobox", { name: "Vorgang" }).click()
    await this.page.getByRole("option", { name: label }).click()
  }

  emptyState() {
    return this.page.getByRole("heading", { name: "Keine Einträge gefunden." })
  }

  heading() {
    return this.page.getByRole("heading", { name: "Historie", level: 1 })
  }

  /** Every row but the header. */
  dataRows() {
    return this.page
      .getByRole("row")
      .filter({ has: this.page.getByRole("cell") })
  }

  movementRow(barcode: string) {
    return this.page.getByRole("row").filter({ hasText: barcode })
  }
}
