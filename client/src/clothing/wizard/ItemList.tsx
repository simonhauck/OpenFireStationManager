import type { ReactNode } from "react"
import RenderIf from "#/components/base/RenderIf"
import Sheet from "#/components/base/Sheet"

interface ItemListProps {
  title: string
  count: number
  /** Off when something else, such as a tab, already shows title and count. */
  isTitleShown?: boolean
  children: ReactNode
}

/** A named list of pieces with its running count. */
export default function ItemList({
  title,
  count,
  isTitleShown = true,
  children,
}: ItemListProps) {
  return (
    <section aria-label={title}>
      <Sheet>
        <RenderIf when={isTitleShown}>
          <div className="font-heading flex items-baseline justify-between px-4 py-3 text-2xl font-bold">
            <h2>{title}</h2>
            <span className="tabular-nums">{count}</span>
          </div>
        </RenderIf>
        {children}
      </Sheet>
    </section>
  )
}
