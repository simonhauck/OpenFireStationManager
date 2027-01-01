import { Banner } from "@astryxdesign/core/Banner"
import type { InventoryReconciliationPreviewResponse } from "#/clothing/model/inventoryReconciliation"
import ReviewBlock from "#/clothing/wizard/ReviewBlock"
import ErrorState from "#/components/base/ErrorState"
import ListSkeleton from "#/components/base/ListSkeleton"
import RenderIf from "#/components/base/RenderIf"
import { countLabel } from "#/lib/countLabel"

interface InventoryDiffProps {
  diff: InventoryReconciliationPreviewResponse | undefined
  isError: boolean
}

/** What the scan changes, the pieces that lose their Standort first. */
export default function InventoryDiff({ diff, isError }: InventoryDiffProps) {
  if (isError) {
    return (
      <ErrorState message="Differenzen konnten nicht berechnet werden. Bitte geh einen Schritt zurück und versuche es erneut." />
    )
  }

  if (diff === undefined) {
    return <ListSkeleton label="Differenzen werden berechnet..." />
  }

  const { missingItems, foundItems, unchangedItems } = diff

  return (
    <>
      <RenderIf when={missingItems.length > 0}>
        <Banner
          status="warning"
          title="Fehlende Kleidung ist danach keinem Standort mehr zugeordnet."
        />
      </RenderIf>
      <ReviewBlock
        title="Fehlend"
        summary={`${countLabel(missingItems.length)} ohne Standort`}
        items={missingItems}
        emptyText="Keine fehlenden Kleidungsstücke."
      />
      <ReviewBlock
        title="Gefunden"
        summary={`${countLabel(foundItems.length)} neu an diesem Standort`}
        items={foundItems}
        emptyText="Keine neu gefundenen Kleidungsstücke."
      />
      <ReviewBlock
        title="Unverändert"
        summary={`${countLabel(unchangedItems.length)} bereits am Standort`}
        items={unchangedItems}
        emptyText="Keine unveränderten Kleidungsstücke."
      />
    </>
  )
}
