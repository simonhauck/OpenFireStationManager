import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"

export function containsItem(
  items: ResolvedClothingItem[],
  item: ResolvedClothingItem,
): boolean {
  return items.some((other) => other.clothingItem.id === item.clothingItem.id)
}
