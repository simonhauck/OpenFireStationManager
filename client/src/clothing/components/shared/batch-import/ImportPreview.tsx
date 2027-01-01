import { Button } from "@astryxdesign/core/Button"
import type { ReactNode } from "react"
import ErrorState from "#/components/base/ErrorState"
import PageSubSection from "#/components/base/PageSubSection"
import RenderIf from "#/components/base/RenderIf"
import Sheet from "#/components/base/Sheet"
import { countLabel } from "#/lib/countLabel"

interface ImportPreviewProps {
  count: number
  isPending: boolean
  errorMessage: string | undefined
  cancelHref: string
  onSubmit: () => void
  /** One row per entry. */
  children: ReactNode
}

/** The entries as they will be created, to check before importing. */
export default function ImportPreview({
  count,
  isPending,
  errorMessage,
  cancelHref,
  onSubmit,
  children,
}: ImportPreviewProps) {
  return (
    <PageSubSection
      title="Vorschau"
      subtitle={countLabel(count, "Eintrag", "Einträge")}
    >
      <Sheet>{children}</Sheet>
      <RenderIf when={errorMessage !== undefined}>
        <ErrorState message={errorMessage ?? ""} />
      </RenderIf>
      <div className="flex flex-wrap justify-end gap-2 pt-2">
        <Button label="Abbrechen" href={cancelHref} />
        <Button
          label="Importieren"
          variant="primary"
          onClick={onSubmit}
          isLoading={isPending}
        />
      </div>
    </PageSubSection>
  )
}
