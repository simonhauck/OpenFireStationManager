import { IconButton } from "@astryxdesign/core/IconButton"
import { Trash2 } from "lucide-react"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"

interface RemoveItemButtonProps {
  item: ResolvedClothingItem
  onRemove: (itemId: number) => void
}

export default function RemoveItemButton({
  item,
  onRemove,
}: RemoveItemButtonProps) {
  return (
    <IconButton
      variant="ghost"
      label={`${item.clothingType.name} entfernen`}
      tooltip="Entfernen"
      icon={<Trash2 className="size-5" />}
      onClick={() => onRemove(item.clothingItem.id)}
    />
  )
}
