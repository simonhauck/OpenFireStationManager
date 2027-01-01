import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import type { ReactNode } from "react"
import PageFrame from "#/components/base/PageFrame"
import RenderIf from "#/components/base/RenderIf"
import ParentLink from "#/components/layout/ParentLink"

interface PageSectionProps {
  title: string
  subtitle?: string
  /** At most one primary button; it belongs last. */
  buttons?: ReactNode
  children?: ReactNode
}

/** The frame of every regular page: way back, title, actions, content. */
export default function PageSection({
  title,
  subtitle,
  buttons,
  children,
}: PageSectionProps) {
  return (
    <PageFrame>
      <div className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-end md:justify-between">
        <div className="flex min-w-0 max-w-3xl flex-col items-start gap-1">
          <ParentLink />
          <Heading level={1} className="hyphens-auto">
            {title}
          </Heading>
          <RenderIf when={subtitle !== undefined}>
            <Text as="p" color="secondary">
              {subtitle}
            </Text>
          </RenderIf>
        </div>
        <RenderIf when={buttons !== undefined}>
          <div className="flex flex-wrap gap-2">{buttons}</div>
        </RenderIf>
      </div>
      <RenderIf when={children !== undefined}>
        <div className="flex flex-col gap-10">{children}</div>
      </RenderIf>
    </PageFrame>
  )
}
