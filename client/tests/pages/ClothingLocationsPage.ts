import type { Page } from "@playwright/test"
import { RowMenu } from "./RowMenu"

const LOCATION_TYPE_LABELS = {
  POOL: "Pool",
  WAESCHE: "Wäsche",
  PERSONAL: "Persönlicher Standort",
  OTHER: "Sonstiges",
} as const

export class ClothingLocationsPage {
  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto("/clothing-management/locations")
  }

  async gotoNew() {
    await this.page.goto("/clothing-management/locations/new")
  }

  async gotoBatchImport() {
    await this.page.goto("/clothing-management/locations/batch")
  }

  async openCreateDropdown() {
    await this.page.getByRole("button", { name: "Neuer Standort" }).click()
  }

  async clickCreateSingle() {
    await this.openCreateDropdown()
    await this.page.getByRole("menuitem", { name: "Einzeln erstellen" }).click()
  }

  async clickBatchImport() {
    await this.openCreateDropdown()
    await this.page.getByRole("menuitem", { name: "Massenimport" }).click()
  }

  async selectType(type: keyof typeof LOCATION_TYPE_LABELS) {
    await this.page
      .getByRole("radio", { name: LOCATION_TYPE_LABELS[type] })
      .click()
  }

  async fillName(name: string) {
    await this.page
      .getByRole("textbox", { name: /^Bezeichnung( Erforderlich)?$/ })
      .fill(name)
  }

  async fillComment(comment: string) {
    await this.page.getByRole("textbox", { name: "Kommentar" }).fill(comment)
  }

  async selectMember(name: string) {
    await this.page.getByRole("button", { name: "Mitglied" }).click()
    await this.page.getByPlaceholder("Mitglied suchen...").fill(name)
    await this.page.getByRole("option", { name }).click()
  }

  async submitForm() {
    await this.page.getByRole("button", { name: "Speichern" }).click()
  }

  async clickEditForLocation(name: string) {
    await new RowMenu(this.page, this.locationRow(name)).clickEdit()
  }

  locationRow(name: string) {
    return this.page.getByRole("row").filter({ hasText: name })
  }

  locationNameLink(name: string) {
    return this.locationRow(name).getByRole("link", { name, exact: true })
  }

  // --- Batch import ---

  async selectBatchType(
    label: "Pool" | "Wäsche" | "Persönlicher Standort" | "Sonstiges",
  ) {
    await this.page.getByRole("combobox").click()
    await this.page.getByRole("option", { name: label }).click()
  }

  async fillBatchCsv(csv: string) {
    await this.page.getByRole("textbox").fill(csv)
  }

  async clickPreview() {
    await this.page.getByRole("button", { name: "Vorschau" }).click()
  }

  async clickImport() {
    await this.page.getByRole("button", { name: "Importieren" }).click()
  }

  successMessage() {
    return this.page.getByText(/erfolgreich erstellt/)
  }
}
