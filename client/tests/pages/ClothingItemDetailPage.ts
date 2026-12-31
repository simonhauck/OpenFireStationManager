import type { Page } from "@playwright/test"

export class ClothingItemDetailPage {
  constructor(private readonly page: Page) {}

  heading(name: string) {
    return this.page.getByRole("heading", { name, level: 1 })
  }

  detailsSection() {
    return this.page.getByTestId("section-Details")
  }

  historyRow(text: string) {
    return this.page
      .getByTestId("section-Historie")
      .getByRole("row")
      .filter({ hasText: text })
  }

  origin() {
    return this.page.getByTestId("item-origin")
  }

  async clickEdit() {
    await this.page.getByRole("link", { name: "Bearbeiten" }).click()
  }
}
