import type { ReactNode } from "react"
import { displayBarcode } from "#/clothing/components/shared/barcodeDisplay"
import SizeMark from "#/clothing/components/shared/SizeMark"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems.ts"

interface ClothingItemRowProps {
  item: ResolvedClothingItem
  /** An extra line below the barcode. */
  note?: ReactNode
  actions?: ReactNode
}

/** One piece in a Sheet: size first, then what it is. */
export default function ClothingItemRow({
  item,
  note,
  actions,
}: ClothingItemRowProps) {
  return (
    <div
      data-testid="clothing-item-row"
      className="flex items-center gap-3 px-3 py-2.5"
    >
      <SizeMark size={item.clothingItem.size} />
      <div className="flex min-w-0 flex-1 flex-col items-start">
        <span className="leading-snug font-semibold hyphens-auto">
          {item.clothingType.name}
        </span>
        <span className="text-secondary text-sm tabular-nums">
          {displayBarcode(item.clothingItem) ?? "Ohne Barcode"}
        </span>
        {note}
      </div>
      <div className="flex shrink-0">{actions}</div>
    </div>
  )
}
