import { AlertDialog } from "@astryxdesign/core/AlertDialog"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { deleteClothingItemMutation } from "#/clothing/service/clothingItemsQueries"

interface DeleteClothingItemDialogProps {
  itemId: number
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  onDeleted?: () => void
}

export default function DeleteClothingItemDialog({
  itemId,
  isOpen,
  onOpenChange,
  onDeleted,
}: DeleteClothingItemDialogProps) {
  const queryClient = useQueryClient()
  const { mutate, isPending } = useMutation(
    deleteClothingItemMutation(queryClient),
  )

  function handleDelete() {
    mutate(itemId, {
      onSuccess: () => {
        onOpenChange(false)
        onDeleted?.()
      },
    })
  }

  return (
    <AlertDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="Kleidungsstück löschen"
      description={`Möchten Sie das Kleidungsstück mit der ID ${itemId} wirklich löschen? Seine Historie wird ebenfalls gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.`}
      actionLabel="Löschen"
      onAction={handleDelete}
      cancelLabel="Abbrechen"
      actionVariant="destructive"
      isActionLoading={isPending}
    />
  )
}
