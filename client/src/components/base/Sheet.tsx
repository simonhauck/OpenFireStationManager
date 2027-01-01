import type { ReactNode } from "react"
import { cn } from "#/lib/utils"

interface SheetProps {
  children: ReactNode
  className?: string
}

/** A surface holding divided rows; the only container style of lists. */
export default function Sheet({ children, className }: SheetProps) {
  return (
    <div
      className={cn(
        "divide-border border-border bg-surface divide-y overflow-hidden rounded-lg border",
        className,
      )}
    >
      {children}
    </div>
  )
}

/** The same surface for content that isn't a list: a form or field values. */
export function Panel({ children, className }: SheetProps) {
  return (
    <div
      className={cn(
        "border-border bg-surface rounded-lg border p-4 sm:p-6",
        className,
      )}
    >
      {children}
    </div>
  )
}

/** The same surface for a table, which brings its own row dividers. */
export function TableSheet({ children }: { children: ReactNode }) {
  return (
    <div className="border-border bg-surface overflow-hidden rounded-lg border px-2 pb-2">
      {children}
    </div>
  )
}
