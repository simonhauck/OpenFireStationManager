import { Banner } from "@astryxdesign/core/Banner"
import { Button } from "@astryxdesign/core/Button"
import type { ReactNode } from "react"
import Sheet from "#/components/base/Sheet"

interface ImportResultProps {
  message: string
  overviewHref: string
  /** One row per created entry. */
  children: ReactNode
}

export default function ImportResult({
  message,
  overviewHref,
  children,
}: ImportResultProps) {
  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <Banner status="success" title={message} />
      <Sheet>{children}</Sheet>
      <div className="flex justify-end">
        <Button label="Zur Übersicht" variant="primary" href={overviewHref} />
      </div>
    </div>
  )
}
