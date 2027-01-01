import { Button } from "@astryxdesign/core/Button"
import { type ReactNode, useState } from "react"
import BarcodeImagesGallery from "#/clothing/components/shared/BarcodeImagesGallery"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import ItemSearch from "#/clothing/wizard/ItemSearch"
import ScanFeedback from "#/clothing/wizard/ScanFeedback"
import { useBarcodeScanner } from "#/clothing/wizard/useBarcodeScanner"
import RenderIf from "#/components/base/RenderIf"

interface ScanZoneProps {
  onItem: (item: ResolvedClothingItem) => void
  /** Names the list a piece is in, undefined when it is in none. */
  destinationOf: (item: ResolvedClothingItem) => string | undefined
  /** A further way to add pieces, next to the manual search. */
  extraAction?: ReactNode
}

/** Records pieces by scanning, or by search when a barcode is unreadable. */
export default function ScanZone({
  onItem,
  destinationOf,
  extraAction,
}: ScanZoneProps) {
  const [isSearching, setIsSearching] = useState(false)
  const [lastItem, setLastItem] = useState<ResolvedClothingItem>()

  function handleItem(item: ResolvedClothingItem) {
    setLastItem(item)
    onItem(item)
  }

  const { isLookingUp } = useBarcodeScanner(handleItem)

  return (
    <div className="flex flex-col gap-3">
      <ScanFeedback
        isLookingUp={isLookingUp}
        lastItem={lastItem}
        destination={lastItem && destinationOf(lastItem)}
      />
      <RenderIf when={isSearching}>
        <ItemSearch onItem={handleItem} />
      </RenderIf>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {extraAction}
        <Button
          size="lg"
          label={
            isSearching
              ? "Stattdessen Scanner verwenden"
              : "Stattdessen manuell suchen"
          }
          onClick={() => setIsSearching(!isSearching)}
        />
        <BarcodeImagesGallery />
      </div>
    </div>
  )
}
