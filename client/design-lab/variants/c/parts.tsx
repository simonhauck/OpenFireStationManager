import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Heading } from "@astryxdesign/core/Heading"
import type { ReactNode } from "react"

/** The one left edge: header, content and footer share this shell. */
export const SHELL = "mx-auto w-full max-w-[74rem] px-5 sm:px-8"

export function Page({
  children,
  isWide = false,
}: {
  children: ReactNode
  isWide?: boolean
}) {
  return (
    <div className={`${SHELL} pt-6 pb-20 md:pt-14`}>
      <div className={isWide ? "" : "max-w-[55rem]"}>{children}</div>
    </div>
  )
}

export function PageTitle({
  title,
  lead,
  end,
  isCompact = false,
}: {
  title: string
  lead?: ReactNode
  end?: ReactNode
  /** Smaller on phones, so the action stays on the title line. */
  isCompact?: boolean
}) {
  return (
    <div
      className={`flex items-center justify-between gap-x-6 gap-y-3 ${isCompact ? "" : "flex-wrap"}`}
    >
      <div className="min-w-0">
        <Heading
          level={1}
          className={`leading-tight md:text-[2.5rem] ${isCompact ? "text-[1.5rem]" : "text-[1.875rem]"}`}
          textWrap="balance"
        >
          {title}
        </Heading>
        {lead}
      </div>
      {end}
    </div>
  )
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <Heading level={2} className="text-[1.375rem] leading-snug">
      {children}
    </Heading>
  )
}

export function Empty({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="border-y border-border py-10">
      <EmptyState
        headingLevel={2}
        title={title}
        description={description}
        actions={action}
      />
    </div>
  )
}
