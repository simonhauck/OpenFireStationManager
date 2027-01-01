import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import ClothingItemRow from "#/clothing/components/shared/ClothingItemRow"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems.ts"
import type { ClothingLocation } from "#/clothing/model/clothingLocations.ts"
import ErrorState from "#/components/base/ErrorState"
import ListSkeleton from "#/components/base/ListSkeleton"
import PageSubSection from "#/components/base/PageSubSection"
import RenderIf from "#/components/base/RenderIf"
import Sheet from "#/components/base/Sheet"

export interface MemberClothingGroupData {
  location: ClothingLocation
  items: ResolvedClothingItem[] | undefined
  isLoading: boolean
  isError: boolean
}

interface MemberClothingSectionProps {
  groups: MemberClothingGroupData[]
}

export default function MemberClothingSection({
  groups,
}: MemberClothingSectionProps) {
  return (
    <PageSubSection title="Kleidung">
      <RenderIf when={groups.length === 0}>
        <Text type="supporting" as="p">
          Keine Kleidung, da keine Standorte zugewiesen sind.
        </Text>
      </RenderIf>

      <div className="space-y-6">
        {groups.map((group) => (
          <MemberClothingGroup key={group.location.id} group={group} />
        ))}
      </div>
    </PageSubSection>
  )
}

interface MemberClothingGroupProps {
  group: MemberClothingGroupData
}

function MemberClothingGroup({ group }: MemberClothingGroupProps) {
  const { location, items, isLoading, isError } = group

  return (
    <div data-testid="clothing-group" className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <Heading level={3}>{location.name}</Heading>
        <Button
          label="Details"
          variant="secondary"
          href={`/clothing-management/locations/${location.id}`}
        />
      </div>

      <RenderIf when={isLoading}>
        <ListSkeleton label="Kleidung wird geladen..." />
      </RenderIf>

      <RenderIf when={isError}>
        <ErrorState message="Kleidung konnte nicht geladen werden." />
      </RenderIf>

      <RenderIf when={items !== undefined && items.length === 0}>
        <Text type="supporting" as="p">
          Keine Kleidung an diesem Standort.
        </Text>
      </RenderIf>

      <RenderIf when={items !== undefined && items.length > 0}>
        <Sheet>
          {(items ?? []).map((item) => (
            <ClothingItemRow key={item.clothingItem.id} item={item} />
          ))}
        </Sheet>
      </RenderIf>
    </div>
  )
}
