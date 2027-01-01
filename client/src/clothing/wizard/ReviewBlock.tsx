import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import ClothingItemRow from "#/clothing/components/shared/ClothingItemRow"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import Sheet from "#/components/base/Sheet"

interface ReviewBlockProps {
  title: string
  /** What happens to the pieces, e.g. "3 Teile in Spind 1". */
  summary: string
  items: ResolvedClothingItem[]
  emptyText: string
}

/** The pieces that are booked together, as the last check before doing so. */
export default function ReviewBlock({
  title,
  summary,
  items,
  emptyText,
}: ReviewBlockProps) {
  return (
    <section aria-label={title}>
      <Sheet>
        <div className="p-4">
          <Heading level={2}>{title}</Heading>
          <Text weight="semibold">
            {items.length === 0 ? emptyText : summary}
          </Text>
        </div>
        {items.map((item) => (
          <ClothingItemRow key={item.clothingItem.id} item={item} />
        ))}
      </Sheet>
    </section>
  )
}
