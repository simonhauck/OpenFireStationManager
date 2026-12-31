import { getLabState } from "@lab/frame/labStore"
import { mockStore } from "@lab/mock/api"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"

let scanCount = 0

function barcodeOf(item: ResolvedClothingItem) {
  return item.clothingItem.barcode ?? item.clothingItem.manufacturerBarcode
}

/**
 * Types a plausible barcode on `window` the way a hand scanner does, so the
 * production scanner component and the variants react through the same path.
 */
export function simulateScan() {
  const { screen } = getLabState()
  scanCount += 1
  // While swapping, every third scan is a garment from somebody's locker: it
  // shows how a screen handles a piece that is not recorded in the pool.
  const origin =
    screen === "checkout"
      ? scanCount % 3 === 0
        ? "PERSONAL"
        : "POOL"
      : screen === "return-pool"
        ? "WAESCHE"
        : "PERSONAL"
  const candidates = mockStore
    .getItems()
    .filter((item) => item.location?.type === origin && barcodeOf(item))
  const item = candidates[(scanCount * 37) % candidates.length]
  const barcode = item && barcodeOf(item)
  if (!barcode) return

  const active = document.activeElement
  if (active instanceof HTMLElement) active.blur()
  for (const key of [...barcode, "Enter"]) {
    document.body.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true }),
    )
  }
}
