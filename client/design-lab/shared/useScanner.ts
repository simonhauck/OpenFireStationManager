import { useToast } from "@astryxdesign/core/Toast"
import type { SearchableItem, SearchSource } from "@astryxdesign/core/Typeahead"
import { itemBarcode } from "@lab/shared/labels"
import { useEffect, useMemo, useRef, useState } from "react"
import {
  getItemByBarcode,
  searchClothingItems,
} from "#/clothing/checkout/service/checkoutQueries"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"

const SCANNER_TIMEOUT_MS = 50

/**
 * Keyboard-wedge capture, same behaviour as ClothingItemScanner in production
 * (which bundles it with markup and therefore cannot be restyled).
 */
export function useScanner(onItem: (item: ResolvedClothingItem) => void) {
  const [isScanning, setIsScanning] = useState(false)
  const [lastItem, setLastItem] = useState<ResolvedClothingItem>()
  const showToast = useToast()
  const latest = useRef({ onItem, showToast })
  latest.current = { onItem, showToast }

  useEffect(() => {
    let buffer = ""
    let timer: ReturnType<typeof setTimeout> | undefined
    let isBusy = false

    async function flush() {
      clearTimeout(timer)
      const barcode = buffer.trim()
      buffer = ""
      if (!barcode || isBusy) return
      isBusy = true
      setIsScanning(true)
      try {
        const item = await getItemByBarcode(barcode)
        setLastItem(item)
        latest.current.onItem(item)
      } catch {
        latest.current.showToast({
          body: `Unbekannter Barcode: ${barcode}`,
          type: "error",
          isAutoHide: true,
        })
      } finally {
        isBusy = false
        setIsScanning(false)
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      const target = event.target
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        (target instanceof HTMLElement && target.isContentEditable)
      ) {
        return
      }
      if (event.key === "Enter") {
        void flush()
        return
      }
      if (event.key.length !== 1) return
      buffer += event.key
      clearTimeout(timer)
      timer = setTimeout(() => void flush(), SCANNER_TIMEOUT_MS)
    }

    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      clearTimeout(timer)
    }
  }, [])

  return { isScanning, lastItem }
}

export interface ItemSearchResult extends SearchableItem {
  auxiliaryData: ResolvedClothingItem
}

/** Manual search as the scanner's fallback; feed it to <Typeahead>. */
export function useItemSearchSource(): SearchSource<ItemSearchResult> {
  return useMemo(
    () => ({
      search: async (query: string) => {
        const results = await searchClothingItems(query).catch(() => [])
        return results.map((item) => {
          const barcode = itemBarcode(item)
          return {
            id: String(item.clothingItem.id),
            label: `${item.clothingType.name} ${item.clothingItem.size}${barcode ? ` (${barcode})` : ""}`,
            auxiliaryData: item,
          }
        })
      },
      bootstrap: () => [],
    }),
    [],
  )
}
