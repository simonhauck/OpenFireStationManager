import { Selector } from "@astryxdesign/core/Selector"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import CsvInput from "#/clothing/components/shared/batch-import/CsvInput"
import ImportPreview from "#/clothing/components/shared/batch-import/ImportPreview"
import ImportResult from "#/clothing/components/shared/batch-import/ImportResult"
import { parseClothingLocationsCsv } from "#/clothing/components/shared/batchImportCsv"
import { LOCATION_TYPE_LABELS } from "#/clothing/components/shared/clothingLocationLabel"
import LocationName from "#/clothing/components/shared/LocationName"
import type {
  CreateClothingLocationRequest,
  LocationType,
} from "#/clothing/model/clothingLocations"
import { batchCreateClothingLocationsMutation } from "#/clothing/service/clothingLocationsQueries"
import ErrorState from "#/components/base/ErrorState"
import PageSection from "#/components/base/PageSection"
import PhoneRow from "#/components/base/PhoneRow"
import RenderIf from "#/components/base/RenderIf"
import RoleGuard from "#/components/base/RoleGuard"
import { Panel } from "#/components/base/Sheet"

const OVERVIEW_HREF = "/clothing-management/locations"

const TYPE_OPTIONS = Object.entries(LOCATION_TYPE_LABELS).map(
  ([value, label]) => ({ value, label }),
)

export default function LocationBatchImportPage() {
  return (
    <RoleGuard allowedRoles={["KLEIDERWART"]}>
      <PageSection
        title="Massenimport von Standorten"
        subtitle="Lege viele Standorte einer Art auf einmal an."
      >
        <LocationBatchImport />
      </PageSection>
    </RoleGuard>
  )
}

function LocationBatchImport() {
  const [type, setType] = useState<LocationType>("POOL")
  const [csv, setCsv] = useState("")
  const [parseErrors, setParseErrors] = useState<string[]>([])
  const [preview, setPreview] = useState<CreateClothingLocationRequest[]>([])
  const {
    mutate: createLocations,
    data: createdLocations,
    isError,
    isPending,
    reset: resetMutation,
  } = useMutation(batchCreateClothingLocationsMutation(useQueryClient()))

  function resetPreview() {
    setPreview([])
    setParseErrors([])
    resetMutation()
  }

  function handlePreview() {
    resetPreview()
    const { rows, errors } = parseClothingLocationsCsv(csv)
    setParseErrors(errors)
    if (errors.length > 0) return
    setPreview(
      rows.map(({ name, comment }) => ({
        name,
        comment,
        onlyVisibleForKleiderwart: false,
        type,
      })),
    )
  }

  if (createdLocations !== undefined) {
    return (
      <ImportResult
        message={`${createdLocations.length} Standort(e) erfolgreich erstellt.`}
        overviewHref={OVERVIEW_HREF}
      >
        {createdLocations.map((location) => (
          <PhoneRow
            key={location.id}
            title={
              <LocationName locationId={location.id} name={location.name} />
            }
            details={[LOCATION_TYPE_LABELS[location.type], location.comment]}
          />
        ))}
      </ImportResult>
    )
  }

  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <Panel className="flex flex-col gap-8">
        <Selector
          label="Standorttyp"
          options={TYPE_OPTIONS}
          value={type}
          onChange={(value) => {
            setType(value as LocationType)
            resetPreview()
          }}
          width="100%"
        />
        <CsvInput
          title="CSV-Daten eingeben"
          format="Bezeichnung*, Kommentar"
          example="Schrank A,Hauptgebäude EG"
          placeholder={"Schrank A,Hauptgebäude EG\nRegal B\nSpind 3,Umkleide"}
          value={csv}
          onChange={(value) => {
            setCsv(value)
            resetPreview()
          }}
          onPreview={handlePreview}
        />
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
          errorMessage={
            isError ? "Die Standorte konnten nicht erstellt werden." : undefined
          }
          cancelHref={OVERVIEW_HREF}
          onSubmit={() => createLocations({ items: preview })}
        >
          {preview.map((location, index) => (
            <PhoneRow
              // biome-ignore lint/suspicious/noArrayIndexKey: entries have no ID before they are created and never change order.
              key={index}
              title={location.name}
              details={[LOCATION_TYPE_LABELS[location.type], location.comment]}
            />
          ))}
        </ImportPreview>
      </RenderIf>
    </div>
  )
}
