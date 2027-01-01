import { useToast } from "@astryxdesign/core/Toast"
import { useEffect, useEffectEvent, useRef, useState } from "react"
import { getItemByBarcode } from "#/clothing/checkout/service/checkoutQueries"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"

/** Barcode scanners typically send all characters within this window (ms). */
const SCANNER_TIMEOUT_MS = 50

function isTextField(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  )
}

/**
 * Listens for a barcode scanner, which types like a keyboard, anywhere on the
 * page and looks up the scanned piece.
 */
export function useBarcodeScanner(
  onScan: (item: ResolvedClothingItem) => void,
) {
  const [isLookingUp, setIsLookingUp] = useState(false)
  const isBusyRef = useRef(false)
  const showToast = useToast()

  const lookUp = useEffectEvent(async (barcode: string) => {
    if (isBusyRef.current) return
    isBusyRef.current = true
    setIsLookingUp(true)
    try {
      onScan(await getItemByBarcode(barcode))
    } catch {
      showToast({
        body: `Unbekannter Barcode: ${barcode}`,
        type: "error",
        isAutoHide: true,
      })
    } finally {
      isBusyRef.current = false
      setIsLookingUp(false)
    }
  })

  useEffect(() => {
    let buffer = ""
    let timer: ReturnType<typeof setTimeout> | undefined

    function flush() {
      clearTimeout(timer)
      const barcode = buffer.trim()
      buffer = ""
      if (barcode) void lookUp(barcode)
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (isTextField(event.target)) return

      if (event.key === "Enter") {
        // The scanner's closing Enter must not press a focused button.
        if (buffer) event.preventDefault()
        flush()
        return
      }

      if (event.key.length !== 1) return
      buffer += event.key
      // Some scanners don't send Enter; a short pause ends the barcode too.
      clearTimeout(timer)
      timer = setTimeout(flush, SCANNER_TIMEOUT_MS)
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      clearTimeout(timer)
    }
  }, [])

  return { isLookingUp }
}
