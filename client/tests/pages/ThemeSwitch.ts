import type { Page } from "@playwright/test"

export class ThemeSwitch {
  constructor(private readonly page: Page) {}

  toDark() {
    return this.page.getByRole("button", { name: "Dunkles Design" })
  }

  toLight() {
    return this.page.getByRole("button", { name: "Helles Design" })
  }
}
