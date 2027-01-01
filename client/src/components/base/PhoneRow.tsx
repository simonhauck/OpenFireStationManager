import type { ReactNode } from "react"
import RenderIf from "#/components/base/RenderIf"

interface PhoneRowProps {
  leading?: ReactNode
  title: ReactNode
  /** Further lines; empty ones are left out. */
  details?: (ReactNode | false | undefined)[]
  trailing?: ReactNode
}

/** One entry of a phone list: what it is, a few lines about it, its menu. */
export default function PhoneRow({
  leading,
  title,
  details = [],
  trailing,
}: PhoneRowProps) {
  return (
    <div className="flex min-h-16 items-center gap-3 py-2.5 pr-1 pl-3">
      {leading}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="leading-snug font-semibold hyphens-auto">{title}</div>
        {details.map((detail, index) => (
          <RenderIf
            // biome-ignore lint/suspicious/noArrayIndexKey: the lines have a fixed order and no identity of their own.
            key={index}
            when={Boolean(detail)}
          >
            <div className="text-secondary text-sm hyphens-auto tabular-nums">
              {detail}
            </div>
          </RenderIf>
        ))}
      </div>
      {trailing}
    </div>
  )
}
