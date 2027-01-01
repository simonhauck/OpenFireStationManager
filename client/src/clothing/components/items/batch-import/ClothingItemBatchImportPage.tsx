import { RadioList, RadioListItem } from "@astryxdesign/core/RadioList"
import { Text } from "@astryxdesign/core/Text"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import ImportedItemRow from "#/clothing/components/items/batch-import/ImportedItemRow"
import CsvInput from "#/clothing/components/shared/batch-import/CsvInput"
import ImportPreview from "#/clothing/components/shared/batch-import/ImportPreview"
import ImportResult from "#/clothing/components/shared/batch-import/ImportResult"
import { parseClothingItemsCsv } from "#/clothing/components/shared/batchImportCsv"
import type { CreateOrUpdateClothingItemRequest } from "#/clothing/model/clothingItems"
import type { ClothingType } from "#/clothing/model/clothingType"
import { createBatchClothingItemsMutation } from "#/clothing/service/clothingItemsQueries"
import { useClothingTypes } from "#/clothing/service/clothingTypesQueries"
import ErrorState from "#/components/base/ErrorState"
import PageSection from "#/components/base/PageSection"
import RenderIf from "#/components/base/RenderIf"
import RoleGuard from "#/components/base/RoleGuard"
import { Panel } from "#/components/base/Sheet"

const OVERVIEW_HREF = "/clothing-management/items"

export default function ClothingItemBatchImportPage() {
  return (
    <RoleGuard allowedRoles={["KLEIDERWART"]}>
      <PageSection
        title="Massenimport von Kleidungsstücken"
        subtitle="Lege viele Kleidungsstücke eines Kleidungstyps auf einmal an."
      >
        <ClothingItemBatchImport />
      </PageSection>
    </RoleGuard>
  )
}

function ClothingItemBatchImport() {
  const [typeId, setTypeId] = useState<number>()
  const [csv, setCsv] = useState("")
  const [parseErrors, setParseErrors] = useState<string[]>([])
  const [preview, setPreview] = useState<CreateOrUpdateClothingItemRequest[]>(
    [],
  )
  const { data: clothingTypes = [] } = useClothingTypes()
  const {
    mutate: createItems,
    data: createdItems,
    error,
    isPending,
    reset: resetMutation,
  } = useMutation(createBatchClothingItemsMutation(useQueryClient()))
  const typeName = clothingTypes.find(({ id }) => id === typeId)?.name ?? ""

  function resetPreview() {
    setPreview([])
    setParseErrors([])
    resetMutation()
  }

  function handlePreview() {
    if (typeId === undefined) return
    resetPreview()
    const { rows, errors } = parseClothingItemsCsv(csv)
    setParseErrors(errors)
    if (errors.length === 0) setPreview(rows.map((row) => ({ typeId, ...row })))
  }

  if (createdItems !== undefined) {
    return (
      <ImportResult
        message={`${createdItems.length} Kleidungsstück(e) erfolgreich erstellt.`}
        overviewHref={OVERVIEW_HREF}
      >
        {createdItems.map((item) => (
          <ImportedItemRow key={item.id} item={item} typeName={typeName} />
        ))}
      </ImportResult>
    )
  }

  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <Panel className="flex flex-col gap-8">
        <TypeChoice
          clothingTypes={clothingTypes}
          selectedId={typeId}
          onSelect={(id) => {
            setTypeId(id)
            resetPreview()
          }}
        />
        <RenderIf when={typeId !== undefined}>
          <CsvInput
            title="CSV-Daten eingeben"
            format="Größe*, Barcode, Hersteller-Barcode"
            example="L,ExampleBarcode1,4006381333931"
            placeholder={"L,BARCODE001\nM\nXL,BARCODE003,4006381333931"}
            value={csv}
            onChange={(value) => {
              setCsv(value)
              resetPreview()
            }}
            onPreview={handlePreview}
          />
        </RenderIf>
      </Panel>

      <RenderIf when={parseErrors.length > 0}>
        <ErrorState
          message={`Fehler in der Eingabe:\n${parseErrors.join("\n")}`}
        />
      </RenderIf>

      <RenderIf when={preview.length > 0}>
        <ImportPreview
          count={preview.length}
          isPending={isPending}
          errorMessage={error?.message}
          cancelHref={OVERVIEW_HREF}
          onSubmit={() => createItems(preview)}
        >
          {preview.map((item, index) => (
            <ImportedItemRow
              // biome-ignore lint/suspicious/noArrayIndexKey: entries have no ID before they are created and never change order.
              key={index}
              item={item}
              typeName={typeName}
            />
          ))}
        </ImportPreview>
      </RenderIf>
    </div>
  )
}

interface TypeChoiceProps {
  clothingTypes: ClothingType[]
  selectedId: number | undefined
  onSelect: (id: number) => void
}

function TypeChoice({ clothingTypes, selectedId, onSelect }: TypeChoiceProps) {
  return (
    <>
      <RenderIf when={clothingTypes.length === 0}>
        <Text as="p" color="secondary">
          Keine Kleidungstypen vorhanden.
        </Text>
      </RenderIf>
      <RenderIf when={clothingTypes.length > 0}>
        <RadioList
          label="Kleidungstyp"
          isRequired
          value={selectedId === undefined ? "" : String(selectedId)}
          onChange={(value) => onSelect(Number(value))}
        >
          {clothingTypes.map((type) => (
            <RadioListItem
              key={type.id}
              value={String(type.id)}
              label={type.name}
            />
          ))}
        </RadioList>
      </RenderIf>
    </>
  )
}
