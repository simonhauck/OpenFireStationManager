import { pixel, proportional } from "@astryxdesign/core/Table"
import { useState } from "react"

import DeleteClothingTypeDialog from "#/clothing/components/types/list/DeleteClothingTypeDialog"
import type { ClothingType } from "#/clothing/model/clothingType"
import DataTable, { type DataColumn } from "#/components/base/DataTable"
import FormattedDate from "#/components/base/FormattedDate"
import PhoneRow from "#/components/base/PhoneRow"
import RowMenu from "#/components/base/RowMenu"

const COLUMNS: DataColumn<ClothingType>[] = [
  {
    key: "name",
    label: "Typ",
    width: proportional(1, { minWidth: 190 }),
    isAlwaysVisible: true,
    compare: (a, b) => a.name.localeCompare(b.name, "de"),
    renderCell: (type) => (
      <span className="font-semibold hyphens-auto">{type.name}</span>
    ),
  },
  {
    key: "createdAt",
    label: "Erstellt am",
    width: pixel(150),
    compare: (a, b) => a.metaData.createdAt.localeCompare(b.metaData.createdAt),
    renderCell: (type) => <FormattedDate value={type.metaData.createdAt} />,
  },
  {
    key: "id",
    label: "ID",
    width: pixel(88),
    align: "end",
    compare: (a, b) => a.id - b.id,
    renderCell: (type) => <span className="tabular-nums">{type.id}</span>,
  },
  {
    key: "actions",
    label: "Aktionen",
    width: pixel(72),
    align: "end",
    isAlwaysVisible: true,
    isLabelHidden: true,
    renderCell: (type) => <ClothingTypeActions type={type} />,
  },
]

export default function ClothingTypesTable({
  types,
}: {
  types: ClothingType[]
}) {
  return (
    <DataTable
      rows={types}
      columns={COLUMNS}
      getRowId={(type) => type.id}
      renderPhoneRow={(type, isShown) => (
        <PhoneRow
          title={type.name}
          details={[
            isShown("createdAt") && (
              <>
                Erstellt am <FormattedDate value={type.metaData.createdAt} />
              </>
            ),
            isShown("id") && `ID ${type.id}`,
          ]}
          trailing={<ClothingTypeActions type={type} />}
        />
      )}
      defaultSort={[{ sortKey: "name", direction: "ascending" }]}
      noun={{ singular: "Kleidungstyp", plural: "Kleidungstypen" }}
      emptyStateTitle="Keine Kleidungstypen gefunden."
    />
  )
}

function ClothingTypeActions({ type }: { type: ClothingType }) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  return (
    <>
      <RowMenu
        subject={`Kleidungstyp ${type.name}`}
        editHref={`/clothing-management/types/${type.id}/edit`}
        onDelete={() => setIsDeleteDialogOpen(true)}
      />
      <DeleteClothingTypeDialog
        type={type}
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      />
    </>
  )
}
