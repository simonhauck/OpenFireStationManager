import {
  type SearchableItem,
  type SearchSource,
  Typeahead,
} from "@astryxdesign/core/Typeahead"
import { Search } from "lucide-react"
import { useState } from "react"
import { searchClothingItems } from "#/clothing/checkout/service/checkoutQueries"
import { displayBarcode } from "#/clothing/components/shared/barcodeDisplay"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"

const MIN_QUERY_LENGTH = 2

interface ItemSearchResult extends SearchableItem {
  auxiliaryData: ResolvedClothingItem
}

const searchSource: SearchSource<ItemSearchResult> = {
  search: async (query) => {
    // The search only backs up the scanner, so a failure just finds nothing.
    const items = await searchClothingItems(query).catch(() => [])
    return items.map((item) => ({
      id: String(item.clothingItem.id),
      label: formatItem(item),
      auxiliaryData: item,
    }))
  },
  bootstrap: () => [],
}

function formatItem({
  clothingType,
  clothingItem,
}: ResolvedClothingItem): string {
  const barcode = displayBarcode(clothingItem)
  const name = `${clothingType.name} ${clothingItem.size}`
  return barcode ? `${name} (${barcode})` : name
}

/** Finds a piece by typing when its barcode can't be scanned. */
export default function ItemSearch({
  onItem,
}: {
  onItem: (item: ResolvedClothingItem) => void
}) {
  const [query, setQuery] = useState("")

  return (
    <Typeahead<ItemSearchResult>
      label="Kleidungsstück"
      isLabelHidden
      hasAutoFocus
      placeholder="Kleidungsstück suchen..."
      searchSource={searchSource}
      value={null}
      renderItem={(result) => (
        <span className="py-1 hyphens-auto whitespace-normal">
          {result.label}
        </span>
      )}
      onChange={(result) => {
        if (result) onItem(result.auxiliaryData)
      }}
      onChangeQuery={setQuery}
      minQueryLength={MIN_QUERY_LENGTH}
      size="lg"
      width="100%"
      hasClear={false}
      startIcon={Search}
      emptySearchText={
        query.length < MIN_QUERY_LENGTH
          ? "Mindestens 2 Zeichen eingeben..."
          : "Keine Ergebnisse."
      }
    />
  )
}
