import { cn } from "#/lib/utils"

/**
 * The size of a garment as the first thing to read in a row. All marks are
 * equally wide, so that the rows line up; long sizes wrap and add height.
 */
export default function SizeMark({ size }: { size: string }) {
  return (
    <span
      title={`Größe ${size}`}
      className={cn(
        "bg-muted text-primary font-heading flex min-h-12 w-20 shrink-0 items-center justify-center rounded-md p-1 text-center font-bold tabular-nums",
        size.length > 5
          ? "text-base leading-tight"
          : "text-2xl leading-none whitespace-nowrap",
      )}
    >
      <span className="min-w-0 wrap-break-word hyphens-manual">
        {breakable(size)}
      </span>
    </span>
  )
}

/** Lets "Einheitsgröße" break at its syllable instead of overflowing. */
function breakable(size: string) {
  return size.replace("Einheitsgröße", "Einheits\u00adgröße")
}
