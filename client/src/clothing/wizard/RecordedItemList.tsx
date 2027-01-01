import type { ReactNode } from "react"
import ClothingItemRow from "#/clothing/components/shared/ClothingItemRow"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import ItemList from "#/clothing/wizard/ItemList"
import RemoveItemButton from "#/clothing/wizard/RemoveItemButton"
import RenderIf from "#/components/base/RenderIf"

interface RecordedItemListProps {
  title: string
  items: ResolvedClothingItem[]
  renderNote?: (item: ResolvedClothingItem) => ReactNode
  onRemove: (itemId: number) => void
}

/** The pieces recorded so far; absent until there is one. */
export default function RecordedItemList({
  title,
  items,
  renderNote,
  onRemove,
}: RecordedItemListProps) {
  return (
    <RenderIf when={items.length > 0}>
      <ItemList title={title} count={items.length}>
        {items.map((item) => (
          <ClothingItemRow
            key={item.clothingItem.id}
            item={item}
            note={renderNote?.(item)}
            actions={<RemoveItemButton item={item} onRemove={onRemove} />}
          />
        ))}
      </ItemList>
    </RenderIf>
  )
}
