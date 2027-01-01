import type { Page } from "@playwright/test"

export class PoolKlamottenPage {
  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto("/pool-clothing")
  }

  loadingIndicator() {
    return this.page.getByText("Übersicht wird geladen...")
  }

  emptyState() {
    return this.page.getByText(
      "Es sind keine Standorte für die Anzeige konfiguriert.",
    )
  }

  /** The locations share the page as tabs; only the chosen one is shown. */
  async selectLocation(locationName: string) {
    await this.page.getByRole("button", { name: locationName }).click()
  }

  locationSection(locationName: string) {
    return this.page.getByTestId(`section-${locationName}`)
  }

  /** The stock of one Kleidungstyp at a location. */
  typeStock(locationName: string, typeName: string) {
    return this.locationSection(locationName).getByRole("region", {
      name: typeName,
    })
  }

  detailsLink(locationName: string) {
    return this.locationSection(locationName).getByRole("link", {
      name: "Details",
      exact: true,
    })
  }

  checkoutButton() {
    return this.page.getByText("Klamotten tauschen", { exact: true })
  }
}
