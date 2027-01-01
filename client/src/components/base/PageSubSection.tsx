import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import type { ReactNode } from "react"
import RenderIf from "#/components/base/RenderIf"

interface PageSubSectionProps {
  title: string
  subtitle?: string
  right?: ReactNode
  children?: ReactNode
}

export default function PageSubSection({
  title,
  subtitle,
  right,
  children,
}: PageSubSectionProps) {
  return (
    <section
      data-testid={`section-${title}`}
      aria-label={title}
      className="flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <Heading level={2} className="hyphens-auto">
            {title}
          </Heading>
          <RenderIf when={subtitle !== undefined}>
            <Text as="p" color="secondary">
              {subtitle}
            </Text>
          </RenderIf>
        </div>
        <RenderIf when={right !== undefined}>{right}</RenderIf>
      </div>
      {children}
    </section>
  )
}
