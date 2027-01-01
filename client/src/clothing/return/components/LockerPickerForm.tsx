import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { List } from "@astryxdesign/core/List"
import { Text } from "@astryxdesign/core/Text"
import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import ClothingItemCheckRow from "#/clothing/components/shared/ClothingItemCheckRow"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import { getClothingLocationItemsQuery } from "#/clothing/service/clothingLocationsQueries"
import { containsItem } from "#/clothing/wizard/containsItem"
import LocationSelector from "#/clothing/wizard/LocationSelector"
import { useLocationOptions } from "#/clothing/wizard/useLocationOptions"
import RenderIf from "#/components/base/RenderIf"

interface LockerPickerFormProps {
  recordedItems: ResolvedClothingItem[]
  onCancel: () => void
  onSubmit: (items: ResolvedClothingItem[]) => void
}

export default function LockerPickerForm({
  recordedItems,
  onCancel,
  onSubmit,
}: LockerPickerFormProps) {
  const [lockerId, setLockerId] = useState<number>()
  const [selectedItems, setSelectedItems] = useState<ResolvedClothingItem[]>([])
  const { options } = useLocationOptions("PERSONAL")
  const { data: lockerItems } = useQuery({
    ...getClothingLocationItemsQuery(lockerId ?? 0),
    enabled: lockerId !== undefined,
  })

  function handleLockerChange(id: number) {
    setLockerId(id)
    setSelectedItems([])
  }

  function toggle(item: ResolvedClothingItem) {
    setSelectedItems((previous) =>
      containsItem(previous, item)
        ? previous.filter((i) => i.clothingItem.id !== item.clothingItem.id)
        : [...previous, item],
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <Heading level={2}>Aus Spind auswählen</Heading>
      <LocationSelector
        label="Spind"
        options={options}
        selectedId={lockerId}
        onSelect={handleLockerChange}
      />

      <RenderIf when={lockerItems?.length === 0}>
        <Text type="supporting" as="p">
          Keine Kleidung in diesem Spind.
        </Text>
      </RenderIf>

      <RenderIf when={lockerItems !== undefined && lockerItems.length > 0}>
        <List hasDividers>
          {lockerItems?.map((item) => {
            const isRecorded = containsItem(recordedItems, item)
            return (
              <ClothingItemCheckRow
                key={item.clothingItem.id}
                item={item}
                isChecked={isRecorded || containsItem(selectedItems, item)}
                isDisabled={isRecorded}
                onCheck={() => toggle(item)}
              />
            )
          })}
        </List>
      </RenderIf>

      <div className="flex justify-end gap-3 pt-2">
        <Button label="Abbrechen" size="lg" onClick={onCancel} />
        <Button
          label="Hinzufügen"
          variant="primary"
          size="lg"
          isDisabled={selectedItems.length === 0}
          onClick={() => onSubmit(selectedItems)}
        />
      </div>
    </div>
  )
}
