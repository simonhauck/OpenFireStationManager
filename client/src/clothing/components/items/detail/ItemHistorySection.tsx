import { Text } from "@astryxdesign/core/Text"

import MovementHistoryTable from "#/clothing/components/history/MovementHistoryTable"
import type { ClothingItem } from "#/clothing/model/clothingItems"
import FormattedDate from "#/components/base/FormattedDate"
import PageSubSection from "#/components/base/PageSubSection"

/**
 * The movements of one item, followed by its registration. The latter comes
 * from the item itself, because creating an item without a Standort is not a
 * movement and older items predate the log.
 */
export default function ItemHistorySection({ item }: { item: ClothingItem }) {
  return (
    <PageSubSection
      title="Historie"
      subtitle="Standortwechsel seit Beginn der Aufzeichnung"
    >
      <MovementHistoryTable
        filter={{ itemId: item.id }}
        showItem={false}
        emptyStateTitle="Keine Standortwechsel erfasst."
      />
      <Text as="p" type="supporting" className="mt-4" data-testid="item-origin">
        Erfasst am <FormattedDate value={item.metaData.createdAt} showTime />{" "}
        von {item.metaData.createdBy}
      </Text>
    </PageSubSection>
  )
}
