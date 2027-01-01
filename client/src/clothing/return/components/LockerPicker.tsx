import { BottomSheet } from "@astryxdesign/core/BottomSheet"
import { Dialog } from "@astryxdesign/core/Dialog"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import LockerPickerForm from "#/clothing/return/components/LockerPickerForm"
import { useIsPhone } from "#/components/base/useIsPhone"

interface LockerPickerProps {
  isOpen: boolean
  onClose: () => void
  /** Pieces already in the list; they can't be added twice. */
  recordedItems: ResolvedClothingItem[]
  onAdd: (items: ResolvedClothingItem[]) => void
}

/** Adds pieces from a Spind without scanning them. */
export default function LockerPicker({
  isOpen,
  onClose,
  recordedItems,
  onAdd,
}: LockerPickerProps) {
  const isPhone = useIsPhone()

  // Unmounting on close forgets the selection, so each opening starts fresh.
  if (!isOpen) return null

  const form = (
    <LockerPickerForm
      recordedItems={recordedItems}
      onCancel={onClose}
      onSubmit={(items) => {
        onAdd(items)
        onClose()
      }}
    />
  )
  const handleOpenChange = (isNextOpen: boolean) => {
    if (!isNextOpen) onClose()
  }

  if (isPhone) {
    return (
      <BottomSheet
        isOpen
        onOpenChange={handleOpenChange}
        label="Aus Spind auswählen"
        purpose="form"
        height="tall"
        padding={4}
      >
        {form}
      </BottomSheet>
    )
  }

  return (
    <Dialog
      isOpen
      onOpenChange={handleOpenChange}
      purpose="form"
      width={560}
      padding={5}
      aria-label="Aus Spind auswählen"
    >
      {form}
    </Dialog>
  )
}
