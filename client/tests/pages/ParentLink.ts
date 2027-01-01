import type { Page } from "@playwright/test"

export class ParentLink {
  constructor(private readonly page: Page) {}

  link(name: string) {
    return this.page
      .getByRole("navigation", { name: "Übergeordnete Seite" })
      .getByRole("link", { name })
  }
}
