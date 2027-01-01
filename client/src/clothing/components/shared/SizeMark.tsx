import { cn } from "#/lib/utils"

/** The size of a garment as the first thing to read in a row. */
export default function SizeMark({ size }: { size: string }) {
  return (
    <span
      title={`Größe ${size}`}
      className={cn(
        "bg-muted text-primary font-heading flex h-12 w-16 shrink-0 items-center justify-center rounded-md px-1 text-center leading-none font-bold tabular-nums",
        size.length > 5 ? "text-base" : "text-2xl",
      )}
    >
      <span className="hyphens-manual">{breakable(size)}</span>
    </span>
  )
}

/** Lets "Einheitsgröße" break at its syllable instead of overflowing. */
function breakable(size: string) {
  return size.replace("Einheitsgröße", "Einheits\u00adgröße")
}
