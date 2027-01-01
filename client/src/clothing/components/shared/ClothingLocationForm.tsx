import { Button } from "@astryxdesign/core/Button"
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput"
import { RadioList, RadioListItem } from "@astryxdesign/core/RadioList"
import { TextInput } from "@astryxdesign/core/TextInput"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { useState } from "react"

import { LOCATION_TYPE_LABELS } from "#/clothing/components/shared/clothingLocationLabel"
import type { ClothingLocation } from "#/clothing/service/clothingLocationsQueries"
import {
  createClothingLocationMutation,
  updateClothingLocationMutation,
} from "#/clothing/service/clothingLocationsQueries"
import ErrorState from "#/components/base/ErrorState"
import PageSection from "#/components/base/PageSection"
import RenderIf from "#/components/base/RenderIf"
import { Panel } from "#/components/base/Sheet"
import MemberSelect from "#/members/components/shared/MemberSelect"

type LocationType = "POOL" | "WAESCHE" | "PERSONAL" | "OTHER"

const LOCATION_TYPE_OPTIONS: { value: LocationType; label: string }[] = (
  Object.keys(LOCATION_TYPE_LABELS) as LocationType[]
).map((value) => ({ value, label: LOCATION_TYPE_LABELS[value] }))

type ClothingLocationFormProps = {
  existingLocation?: ClothingLocation
}

export default function ClothingLocationForm({
  existingLocation,
}: ClothingLocationFormProps) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const isEditing = existingLocation != null

  const [name, setName] = useState(existingLocation?.name ?? "")
  const [comment, setComment] = useState(existingLocation?.comment ?? "")
  const [onlyVisibleForKleiderwart, setOnlyVisibleForKleiderwart] = useState(
    existingLocation?.onlyVisibleForKleiderwart ?? false,
  )
  const [type, setType] = useState<LocationType | "">(
    existingLocation?.type ?? "",
  )
  const [memberId, setMemberId] = useState<number | undefined>(
    existingLocation?.memberId ?? undefined,
  )

  const isOwnedTypeChange =
    memberId !== undefined && type !== "" && type !== "PERSONAL"

  const {
    mutate: createLocation,
    isPending: isCreatePending,
    error: createError,
  } = useMutation(createClothingLocationMutation(queryClient))

  const {
    mutate: updateLocation,
    isPending: isUpdatePending,
    error: updateError,
  } = useMutation(updateClothingLocationMutation(queryClient))

  const isPending = isCreatePending || isUpdatePending
  const error = createError ?? updateError

  const title = isEditing ? "Standort bearbeiten" : "Standort erstellen"
  const description = isEditing
    ? "Bearbeite die Daten des Standorts."
    : "Erfasse die Daten für einen neuen Standort."
  const cancelHref =
    existingLocation !== undefined
      ? `/clothing-management/locations/${existingLocation.id}`
      : "/clothing-management/locations"

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!type) return

    const body = {
      name,
      comment,
      onlyVisibleForKleiderwart,
      type,
      memberId,
    }

    if (isEditing) {
      updateLocation(
        { id: Number(existingLocation.id), body },
        {
          onSuccess: (updatedLocation) => {
            void navigate({
              to: "/clothing-management/locations/$clothingLocationId",
              params: { clothingLocationId: String(updatedLocation.id) },
            })
          },
        },
      )
    } else {
      createLocation(body, {
        onSuccess: (createdLocation) => {
          void navigate({
            to: "/clothing-management/locations/$clothingLocationId",
            params: { clothingLocationId: String(createdLocation.id) },
          })
        },
      })
    }
  }

  return (
    <PageSection title={title} subtitle={description}>
      <Panel className="w-full max-w-2xl">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <RadioList
            label="Typ"
            isRequired
            value={type}
            onChange={(value) => setType(value as LocationType)}
          >
            {LOCATION_TYPE_OPTIONS.map((option) => (
              <RadioListItem
                key={option.value}
                value={option.value}
                label={option.label}
              />
            ))}
          </RadioList>

          <TextInput
            label="Bezeichnung"
            isRequired
            value={name}
            onChange={setName}
          />

          <RenderIf when={type === "PERSONAL"}>
            <MemberSelect
              selectedMemberId={memberId}
              onMemberChange={setMemberId}
            />
          </RenderIf>

          <TextInput label="Kommentar" value={comment} onChange={setComment} />

          <CheckboxInput
            label="Nur sichtbar für Kleiderwart"
            value={onlyVisibleForKleiderwart}
            onChange={setOnlyVisibleForKleiderwart}
          />

          <RenderIf when={!!error}>
            <ErrorState message="Der Standort konnte nicht gespeichert werden." />
          </RenderIf>

          <RenderIf when={isOwnedTypeChange}>
            <ErrorState message="Dieser Standort ist einem Mitglied zugewiesen. Wechsle zurück zu „Persönlicher Standort“ und entferne das Mitglied, bevor du den Typ änderst." />
          </RenderIf>

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Button label="Abbrechen" variant="secondary" href={cancelHref} />
            <Button
              type="submit"
              label={isPending ? "Wird gespeichert..." : "Speichern"}
              variant="primary"
              isLoading={isPending}
              isDisabled={!type || isOwnedTypeChange}
            />
          </div>
        </form>
      </Panel>
    </PageSection>
  )
}
