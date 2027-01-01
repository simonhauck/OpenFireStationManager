import { Banner } from "@astryxdesign/core/Banner"
import { Heading } from "@astryxdesign/core/Heading"
import { useMediaQuery } from "@astryxdesign/core/hooks"
import { Skeleton } from "@astryxdesign/core/Skeleton"
import { Text } from "@astryxdesign/core/Text"
import { countLabel, stockLevel } from "@lab/shared/labels"
import type { SizeStock } from "@lab/shared/useStock"
import type { ReactNode } from "react"

export function useIsPhone() {
  return useMediaQuery("(max-width: 767px)")
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-8 px-4 py-6 sm:px-6 sm:py-10">
      {children}
    </div>
  )
}

export function PageHead({
  title,
  actions,
}: {
  title: string
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-center md:justify-between">
      <Heading level={1}>{title}</Heading>
      {actions}
    </div>
  )
}

export function Section({
  title,
  aside,
  children,
}: {
  title: string
  aside?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Heading level={2}>{title}</Heading>
        {aside}
      </div>
      {children}
    </section>
  )
}

/** A white sheet holding divided rows; the only container style of lists. */
export function Sheet({ children }: { children: ReactNode }) {
  return (
    <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
      {children}
    </div>
  )
}

/** Size large, count below. Empty sizes are dimmed and dashed, and read "0". */
export function SizeTiles({ sizes }: { sizes: SizeStock[] }) {
  if (sizes.length === 0) {
    return <Text type="supporting">Keine Kleidungsstücke vorhanden.</Text>
  }
  return (
    <ul className="flex flex-wrap gap-1.5">
      {sizes.map(({ size, count }) => {
        const isEmpty = stockLevel(count) === "none"
        return (
          <li
            key={size}
            title={`Größe ${size}: ${countLabel(count)}`}
            className={`flex min-w-14 flex-col items-center rounded-md border px-2 py-1 tabular-nums ${
              isEmpty
                ? "border-border border-dashed text-secondary"
                : "border-transparent bg-muted text-primary"
            }`}
          >
            <span className="whitespace-nowrap font-bold font-heading text-xl leading-tight">
              {size}
            </span>
            <span
              className={`text-sm leading-tight ${isEmpty ? "" : "font-semibold"}`}
            >
              <span className="sr-only">Anzahl </span>
              {count}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

/** One clothing type per row: name and total left, its sizes right. */
export function TypeRow({
  name,
  total,
  sizes,
}: {
  name: string
  total: number
  sizes: SizeStock[]
}) {
  return (
    <div className="grid gap-3 p-4 md:grid-cols-[16rem_minmax(0,1fr)] md:items-center md:gap-6">
      <div className="flex min-w-0 items-baseline justify-between gap-3 md:flex-col md:items-start md:gap-0">
        <Text weight="semibold" wordBreak="break-word">
          <span className="hyphens-auto" lang="de">
            {name}
          </span>
        </Text>
        <span className="shrink-0 text-secondary text-sm tabular-nums">
          {countLabel(total)}
        </span>
      </div>
      <SizeTiles sizes={sizes} />
    </div>
  )
}

export function Loading() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true">
      <span className="sr-only">Wird geladen...</span>
      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} height={84} index={i} />
      ))}
    </div>
  )
}

export function LoadError({ message }: { message: string }) {
  return <Banner status="error" title={message} />
}
