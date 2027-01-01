import { Button } from "@astryxdesign/core/Button"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { useState } from "react"
import LockerPicker from "#/clothing/return/components/LockerPicker"
import { returnMutation } from "#/clothing/return/service/returnQueries"
import { useReturnWizard } from "#/clothing/return/useReturnWizard"
import ConfirmButton from "#/clothing/wizard/ConfirmButton"
import { containsItem } from "#/clothing/wizard/containsItem"
import FocusFrame from "#/clothing/wizard/FocusFrame"
import LocationTiles from "#/clothing/wizard/LocationTiles"
import MissingLocations from "#/clothing/wizard/MissingLocations"
import NextButton from "#/clothing/wizard/NextButton"
import RecordedItemList from "#/clothing/wizard/RecordedItemList"
import ReviewBlock from "#/clothing/wizard/ReviewBlock"
import ScanZone from "#/clothing/wizard/ScanZone"
import SuccessScreen from "#/clothing/wizard/SuccessScreen"
import {
  labelOfOption,
  useLocationOptions,
} from "#/clothing/wizard/useLocationOptions"
import { useSubmitErrorToast } from "#/clothing/wizard/useSubmitErrorToast"
import RenderIf from "#/components/base/RenderIf"
import { countLabel } from "#/lib/countLabel"

type ReturnTarget = "WAESCHE" | "POOL"

const COPY: Record<
  ReturnTarget,
  { title: string; targetQuestion: string; missingTargets: string }
> = {
  POOL: {
    title: "Klamotten in den Pool geben",
    targetQuestion: "In welchen Pool?",
    missingTargets: "Keine Pool-Standorte eingerichtet.",
  },
  WAESCHE: {
    title: "Klamotten in die Wäsche geben",
    targetQuestion: "In welchen Wäschekorb?",
    missingTargets: "Keine Wäsche-Standorte eingerichtet.",
  },
}

export default function ReturnPage({
  returnTarget,
}: {
  returnTarget: ReturnTarget
}) {
  const wizard = useReturnWizard()
  const { step, returnItems, returnLocationId } = wizard.state
  const [isPickerOpen, setIsPickerOpen] = useState(false)
  const navigate = useNavigate()
  const showSubmitError = useSubmitErrorToast()
  const targets = useLocationOptions(returnTarget)
  const { mutateAsync: returnClothing, isPending } = useMutation(
    returnMutation(useQueryClient()),
  )
  const copy = COPY[returnTarget]
  const hasNoTargets = !targets.isPending && targets.options.length === 0

  async function handleSubmit() {
    try {
      await returnClothing({
        targetLocationId: undefined,
        takeItemIds: [],
        returnItemIds: returnItems.map((item) => item.clothingItem.id),
        returnLocationId,
      })
      wizard.submitOk()
    } catch {
      showSubmitError()
    }
  }

  const leave = () => void navigate({ to: "/pool-clothing" })
  const frame = {
    title: copy.title,
    step,
    stepCount: 4,
    onCancel: leave,
    onBack: step === 1 ? leave : wizard.goBack,
  }

  return (
    <>
      <RenderIf when={step === 1}>
        <FocusFrame
          {...frame}
          question="Kleidung scannen"
          primary={
            <NextButton
              isDisabled={returnItems.length === 0}
              onClick={wizard.advanceToTarget}
            />
          }
        >
          <RenderIf when={hasNoTargets}>
            <MissingLocations title={copy.missingTargets} />
          </RenderIf>
          <RenderIf when={!hasNoTargets}>
            <ScanZone
              onItem={wizard.addItem}
              destinationOf={(item) =>
                containsItem(returnItems, item) ? "Rückgabe" : undefined
              }
              extraAction={
                <Button
                  size="lg"
                  label="Aus Spind auswählen"
                  onClick={() => setIsPickerOpen(true)}
                />
              }
            />
            <RecordedItemList
              title="Rückgabe"
              items={returnItems}
              onRemove={wizard.removeItem}
            />
            <LockerPicker
              isOpen={isPickerOpen}
              onClose={() => setIsPickerOpen(false)}
              recordedItems={returnItems}
              onAdd={(items) => items.forEach(wizard.addItem)}
            />
          </RenderIf>
        </FocusFrame>
      </RenderIf>

      <RenderIf when={step === 2}>
        <FocusFrame
          {...frame}
          question={copy.targetQuestion}
          primary={
            <NextButton
              isDisabled={returnLocationId === undefined}
              onClick={() => wizard.goToStep(3)}
            />
          }
        >
          <LocationTiles
            kind={returnTarget}
            options={targets.options}
            selectedId={returnLocationId}
            onSelect={wizard.selectTarget}
          />
        </FocusFrame>
      </RenderIf>

      <RenderIf when={step === 3}>
        <FocusFrame
          {...frame}
          question="Alles richtig?"
          isBackDisabled={isPending}
          primary={
            <ConfirmButton
              isPending={isPending}
              onClick={() => void handleSubmit()}
            />
          }
        >
          <ReviewBlock
            title="Rückgabe"
            summary={`${countLabel(returnItems.length)} in ${labelOfOption(targets.options, returnLocationId)}`}
            items={returnItems}
            emptyText="Keine Kleidung ausgewählt."
          />
        </FocusFrame>
      </RenderIf>

      <RenderIf when={step === 4}>
        <SuccessScreen
          title="Vorgang abgeschlossen"
          message="Die Rückgabe wurde erfolgreich abgeschlossen."
          counts={[{ label: "Rückgabe", count: returnItems.length }]}
          restartLabel="Neuen Vorgang starten"
          onLeave={leave}
          onRestart={wizard.reset}
        />
      </RenderIf>
    </>
  )
}
