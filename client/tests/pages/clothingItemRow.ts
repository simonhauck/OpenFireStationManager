import type { Locator, Page } from "@playwright/test"

/** The entry of one piece in a list, which shows its size apart from its type. */
export function clothingItemRow(
  page: Page,
  typeName: string,
  size: string,
  scope: Page | Locator = page,
) {
  return scope
    .getByTestId("clothing-item-row")
    .filter({ hasText: typeName })
    .filter({ has: page.getByTitle(`Größe ${size}`, { exact: true }) })
}
