import { IconButton } from "@astryxdesign/core/IconButton"
import { ArrowRightLeft } from "lucide-react"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"

interface MoveItemButtonProps {
  item: ResolvedClothingItem
  target: "Ausgabe" | "Rückgabe"
  onMove: (item: ResolvedClothingItem) => void
}

export default function MoveItemButton({
  item,
  target,
  onMove,
}: MoveItemButtonProps) {
  return (
    <IconButton
      variant="ghost"
      label={`${item.clothingType.name} zur ${target} verschieben`}
      tooltip={`Zur ${target} verschieben`}
      icon={<ArrowRightLeft className="size-5" />}
      onClick={() => onMove(item)}
    />
  )
}
