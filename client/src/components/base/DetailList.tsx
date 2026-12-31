import { Text } from "@astryxdesign/core/Text"
import type { ReactNode } from "react"

/** Label/value pairs of a detail page; holds `DetailRow`s. */
export default function DetailList({ children }: { children: ReactNode }) {
  return (
    <dl className="grid grid-cols-1 gap-x-8 gap-y-2 md:grid-cols-[10rem_1fr] md:gap-y-1">
      {children}
    </dl>
  )
}

export function DetailRow({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="contents">
      <dt>
        <Text as="span" type="supporting">
          {label}
        </Text>
      </dt>
      <dd>
        <Text as="span">{children}</Text>
      </dd>
    </div>
  )
}
