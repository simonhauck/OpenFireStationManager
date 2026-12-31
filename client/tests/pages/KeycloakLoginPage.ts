import type { Page } from "@playwright/test"

export class KeycloakLoginPage {
  constructor(private readonly page: Page) {}

  usernameInput() {
    return this.page.locator("#username")
  }

  async login(username: string, password: string) {
    await this.usernameInput().fill(username)
    await this.page.locator("#password").fill(password)
    await this.page.locator("#kc-login").click()
  }
}
