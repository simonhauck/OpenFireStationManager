import { AlertDialog } from "@astryxdesign/core/AlertDialog"
import { useMutation, useQueries, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import type { ClothingLocation } from "#/clothing/model/clothingLocations.ts"
import { getClothingLocationItemsQuery } from "#/clothing/service/clothingLocationsQueries"
import RowMenu from "#/components/base/RowMenu"
import { countLabel } from "#/lib/countLabel"
import type { Member } from "#/members/model/member.ts"

import { deleteMemberMutation } from "#/members/service/memberQueries"

interface MemberActionsProps {
  member: Member
  locations: ClothingLocation[]
}

export default function MemberActions({
  member,
  locations,
}: MemberActionsProps) {
  const queryClient = useQueryClient()
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const itemQueries = useQueries({
    queries: locations.map((location) => ({
      ...getClothingLocationItemsQuery(location.id),
      enabled: isDeleteDialogOpen,
    })),
  })

  const itemCount = itemQueries.reduce(
    (total, query) => total + (query.data?.length ?? 0),
    0,
  )
  const areItemsLoading = itemQueries.some((query) => query.isLoading)

  const { mutateAsync: deleteMember } = useMutation(
    deleteMemberMutation(queryClient),
  )

  const locationsText = countLabel(locations.length, "Standort", "Standorte")
  const itemsText = countLabel(itemCount, "Kleidungsstück", "Kleidungsstücke")
  const deleteBodyText = `Beim Löschen von "${member.name}" werden ${locationsText} und ${itemsText} freigegeben. Die Standorte bleiben erhalten, aber die Kleidung muss anschließend umgelagert werden.`

  async function handleDelete() {
    setIsDeleting(true)
    const deleteSucceeded = await deleteMember(member.id).then(
      () => true,
      () => false,
    )
    setIsDeleting(false)

    if (deleteSucceeded) {
      setIsDeleteDialogOpen(false)
    }
  }

  return (
    <>
      <RowMenu
        subject={`Mitglied ${member.name}`}
        editHref={`/members/${member.id}/edit`}
        onDelete={() => setIsDeleteDialogOpen(true)}
      />
      <AlertDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title="Mitglied löschen"
        description={deleteBodyText}
        actionLabel="Löschen"
        isActionLoading={areItemsLoading || isDeleting}
        onAction={handleDelete}
        cancelLabel="Abbrechen"
        actionVariant="destructive"
      />
    </>
  )
}
