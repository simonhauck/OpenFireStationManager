import { CurrentApp } from "@lab/current/CurrentApp"
import currentCss from "@lab/current/current.css?inline"
import { onScanRequest, useLabState } from "@lab/frame/labStore"
import { simulateScan } from "@lab/frame/simulateScan"
import { mockImageUrl, mockStore } from "@lab/mock/api"
import type { VariantId } from "@lab/protocol"
import { VariantApp } from "@lab/shared/VariantApp"
import variantsCss from "@lab/styles/variants.css?inline"
import { QueryClient } from "@tanstack/react-query"
import { useLayoutEffect } from "react"
import { createRoot } from "react-dom/client"

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
})
const styleElement = document.createElement("style")

/** Only one world's CSS exists at a time: production or variants. */
function applyStyles(variant: VariantId) {
  const css = variant === "current" ? currentCss : variantsCss
  if (styleElement.textContent !== css) styleElement.textContent = css
}

/** <img> bypasses the fetch mock, so barcode photos are resolved here. */
function resolveMockImages() {
  new MutationObserver(() => {
    for (const img of document.querySelectorAll<HTMLImageElement>(
      'img[src*="/api/clothing/types/"]',
    )) {
      const match = /types\/(\d+)\/images\/(\d+)/.exec(img.src)
      const url = match && mockImageUrl(Number(match[1]), Number(match[2]))
      if (url) img.src = url
    }
  }).observe(document.body, { childList: true, subtree: true })
}

function Frame() {
  const { variant, isEmpty } = useLabState()

  useLayoutEffect(() => {
    applyStyles(variant)
  }, [variant])

  useLayoutEffect(() => {
    mockStore.setEmpty(isEmpty)
    void queryClient.invalidateQueries()
  }, [isEmpty])

  if (variant === "current") return <CurrentApp queryClient={queryClient} />
  return <VariantApp queryClient={queryClient} />
}

export function startFrame() {
  const { variant, isEmpty } = window.__LAB_FRAME__ ?? {
    variant: "current" as const,
    isEmpty: false,
  }
  // Prepended so the runtime theme rules, which Astryx appends, come later.
  document.head.prepend(styleElement)
  applyStyles(variant)
  mockStore.setEmpty(isEmpty)
  resolveMockImages()
  onScanRequest(simulateScan)
  const root = document.getElementById("app")
  if (!root) throw new Error("Missing #app")
  createRoot(root).render(<Frame />)
}
