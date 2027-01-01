import { displayBarcode } from "#/clothing/components/shared/barcodeDisplay"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"

export function itemBarcode(item: ResolvedClothingItem): string | undefined {
  return displayBarcode(item.clothingItem)
}

/** "3 Teile", "1 Teil" */
export function countLabel(
  count: number,
  singular = "Teil",
  plural = "Teile",
): string {
  return `${count} ${count === 1 ? singular : plural}`
}

export type StockLevel = "none" | "low" | "ok"

/**
 * PROPOSAL: the app has no notion of scarcity today. The lab calls one or two
 * remaining pieces scarce; a real threshold would need a product decision.
 */
export const LOW_STOCK_MAX = 2
export function stockLevel(count: number): StockLevel {
  if (count === 0) return "none"
  return count <= LOW_STOCK_MAX ? "low" : "ok"
}

/** Orders sizes the way people read them: XS..4XL first, then numbers. */
const LETTER_ORDER = [
  "XXXS",
  "3XS",
  "XXS",
  "2XS",
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "2XL",
  "XXXL",
  "3XL",
  "4XL",
]
export function compareSizes(a: string, b: string): number {
  const rank = (size: string) => {
    const base = size.split(/[ /-]/)[0]?.toUpperCase() ?? size
    const index = LETTER_ORDER.indexOf(base)
    return index === -1 ? LETTER_ORDER.length : index
  }
  return rank(a) - rank(b) || a.localeCompare(b, "de", { numeric: true })
}
