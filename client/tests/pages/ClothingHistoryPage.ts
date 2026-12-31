import type { Page } from "@playwright/test"

export class ClothingHistoryPage {
  constructor(private readonly page: Page) {}

  async gotoFromClothingManagement() {
    await this.page.goto("/clothing-management")
    await this.page.getByRole("link", { name: "Historie" }).click()
  }

  heading() {
    return this.page.getByRole("heading", { name: "Historie", level: 1 })
  }

  movementRow(barcode: string) {
    return this.page.getByRole("row").filter({ hasText: barcode })
  }
}
