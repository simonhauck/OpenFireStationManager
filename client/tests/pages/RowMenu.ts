import type { Locator, Page } from "@playwright/test"

/** The "..." menu with the actions of one table row. */
export class RowMenu {
  constructor(
    private readonly page: Page,
    private readonly row: Locator,
  ) {}

  async clickEdit() {
    await this.choose("Bearbeiten")
  }

  async clickDelete() {
    await this.choose("Löschen")
  }

  private async choose(action: string) {
    await this.row.getByRole("button", { name: /^Aktionen für/ }).click()
    await this.page.getByRole("menuitem", { name: action }).click()
  }
}
