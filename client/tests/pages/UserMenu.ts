import type { Page } from "@playwright/test"

export class UserMenu {
  constructor(private readonly page: Page) {}

  signInButton() {
    return this.page.getByRole("link", { name: "Anmelden", exact: true })
  }

  async logout() {
    await this.page
      .getByLabel(/^Benutzermenü für/)
      .or(this.page.getByAltText(/^Benutzermenü für/))
      .first()
      .click()
    await this.page.getByRole("menuitem", { name: "Abmelden" }).click()
  }
}
