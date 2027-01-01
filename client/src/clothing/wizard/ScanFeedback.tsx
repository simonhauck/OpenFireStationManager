import { Check, ScanBarcode } from "lucide-react"
import { displayBarcode } from "#/clothing/components/shared/barcodeDisplay"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import { cn } from "#/lib/utils"

interface ScanFeedbackProps {
  isLookingUp: boolean
  lastItem: ResolvedClothingItem | undefined
  /** Where the last piece is listed now; undefined once it was removed. */
  destination: string | undefined
}

/** The last recorded piece, big enough to check at arm's length. */
export default function ScanFeedback({
  isLookingUp,
  lastItem,
  destination,
}: ScanFeedbackProps) {
  const hasResult = lastItem !== undefined && destination !== undefined

  return (
    <div
      aria-live="polite"
      className={cn(
        "bg-surface flex min-h-28 items-center gap-4 rounded-lg border-2 p-4 sm:min-h-36 sm:gap-6 sm:p-6",
        hasResult ? "border-accent-bg" : "border-border-strong border-dashed",
      )}
    >
      {hasResult ? (
        <LastItem item={lastItem} destination={destination} />
      ) : (
        <ScannerReady isLookingUp={isLookingUp} />
      )}
    </div>
  )
}

function ScannerReady({ isLookingUp }: { isLookingUp: boolean }) {
  return (
    <>
      <ScanBarcode
        className="text-secondary size-14 shrink-0"
        aria-hidden="true"
      />
      <div className="flex flex-col">
        <span className="font-heading text-2xl leading-tight font-bold">
          {isLookingUp
            ? "Barcode wird verarbeitet…"
            : "Scanner bereit – einfach scannen"}
        </span>
        <span className="text-secondary hidden sm:inline">
          Das zuletzt erfasste Teil erscheint hier.
        </span>
      </div>
    </>
  )
}

function LastItem({
  item,
  destination,
}: {
  item: ResolvedClothingItem
  destination: string
}) {
  return (
    <>
      <span
        className={cn(
          "bg-accent-bg font-heading text-on-accent flex min-h-20 min-w-20 shrink-0 items-center justify-center rounded-md px-3 text-center font-bold tabular-nums sm:min-h-24 sm:min-w-24",
          item.clothingItem.size.length > 5
            ? "max-w-32 text-xl leading-tight"
            : "text-4xl whitespace-nowrap",
        )}
      >
        {item.clothingItem.size}
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="font-heading text-2xl leading-tight font-bold hyphens-auto">
          {item.clothingType.name}
        </span>
        <span className="text-secondary tabular-nums">
          {displayBarcode(item.clothingItem)}
        </span>
        <span className="mt-1 flex items-center gap-1.5 font-semibold">
          <Check className="size-5 shrink-0" aria-hidden="true" />
          {destination}
        </span>
      </div>
    </>
  )
}
