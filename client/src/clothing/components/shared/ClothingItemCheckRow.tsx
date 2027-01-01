import { CheckboxListItem } from "@astryxdesign/core/CheckboxList"
import { displayBarcode } from "#/clothing/components/shared/barcodeDisplay"
import SizeMark from "#/clothing/components/shared/SizeMark"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems.ts"

interface ClothingItemCheckRowProps {
  item: ResolvedClothingItem
  isChecked: boolean
  isDisabled?: boolean
  onCheck: () => void
}

/** One selectable piece; belongs in a List. */
export default function ClothingItemCheckRow({
  item,
  isChecked,
  isDisabled = false,
  onCheck,
}: ClothingItemCheckRowProps) {
  return (
    <CheckboxListItem
      label={
        <span className="font-semibold hyphens-auto whitespace-normal">
          {item.clothingType.name}
        </span>
      }
      aria-label={`${item.clothingType.name} – ${item.clothingItem.size}`}
      description={displayBarcode(item.clothingItem) ?? "Ohne Barcode"}
      endContent={<SizeMark size={item.clothingItem.size} />}
      isChecked={isChecked}
      isDisabled={isDisabled}
      onCheck={onCheck}
    />
  )
}
