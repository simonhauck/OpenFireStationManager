import { BottomSheet } from "@astryxdesign/core/BottomSheet"
import { Button } from "@astryxdesign/core/Button"
import { CheckboxListItem } from "@astryxdesign/core/CheckboxList"
import { Dialog } from "@astryxdesign/core/Dialog"
import { Heading } from "@astryxdesign/core/Heading"
import { List } from "@astryxdesign/core/List"
import { Selector } from "@astryxdesign/core/Selector"
import { Text } from "@astryxdesign/core/Text"
import { itemBarcode } from "@lab/shared/labels"
import { useItemsTable } from "@lab/shared/useItemsTable"
import { useState } from "react"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import { SizeMark, type TargetOption } from "./flowParts"
import { useIsPhone } from "./parts"

/** "Aus Spind auswählen": sheet on phones, dialog otherwise. */
export function LockerPicker({
  isOpen,
  onClose,
  lockers,
  existingIds,
  onAdd,
}: {
  isOpen: boolean
  onClose: () => void
  lockers: TargetOption[]
  existingIds: Set<number>
  onAdd: (items: ResolvedClothingItem[]) => void
}) {
  const isPhone = useIsPhone()
  const { sortedRows } = useItemsTable()
  const [lockerId, setLockerId] = useState<number>()
  const [checked, setChecked] = useState<Set<number>>(new Set())
  const items = sortedRows
    .filter((row) => row.locationId === lockerId)
    .map((row) => row.item)

  function close() {
    setLockerId(undefined)
    setChecked(new Set())
    onClose()
  }

  function toggle(id: number) {
    setChecked((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const content = (
    <div className="flex flex-col gap-4">
      <Heading level={2}>Aus Spind auswählen</Heading>
      <Selector
        label="Spind"
        isLabelHidden
        options={lockers}
        value={lockerId === undefined ? undefined : String(lockerId)}
        onChange={(value) => {
          setLockerId(Number(value))
          setChecked(new Set())
        }}
        hasSearch
        size="lg"
        width="100%"
        placeholder="Spind auswählen..."
        searchPlaceholder="Spind suchen..."
        emptySearchText="Kein Spind gefunden."
      />
      {lockerId !== undefined && items.length === 0 && (
        <Text type="supporting">Keine Kleidung in diesem Spind.</Text>
      )}
      {items.length > 0 && (
        <List hasDividers>
          {items.map((item) => {
            const id = item.clothingItem.id
            const isAdded = existingIds.has(id)
            return (
              <CheckboxListItem
                key={id}
                label={
                  <span lang="de" className="hyphens-auto whitespace-normal">
                    {item.clothingType.name}
                  </span>
                }
                aria-label={`${item.clothingType.name} – ${item.clothingItem.size}`}
                description={itemBarcode(item)}
                endContent={<SizeMark size={item.clothingItem.size} />}
                isChecked={isAdded || checked.has(id)}
                isDisabled={isAdded}
                onCheck={() => toggle(id)}
              />
            )
          })}
        </List>
      )}
      <div className="flex justify-end gap-3 pt-2">
        <Button label="Abbrechen" size="lg" onClick={close} />
        <Button
          label="Hinzufügen"
          variant="primary"
          size="lg"
          isDisabled={checked.size === 0}
          onClick={() => {
            onAdd(
              items.filter(
                (i) =>
                  checked.has(i.clothingItem.id) &&
                  !existingIds.has(i.clothingItem.id),
              ),
            )
            close()
          }}
        />
      </div>
    </div>
  )

  const onOpenChange = (next: boolean) => {
    if (!next) close()
  }
  return isPhone ? (
    <BottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      label="Aus Spind auswählen"
      purpose="form"
      height="tall"
      padding={4}
    >
      {content}
    </BottomSheet>
  ) : (
    <Dialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      purpose="form"
      width={560}
      padding={5}
    >
      {content}
    </Dialog>
  )
}
