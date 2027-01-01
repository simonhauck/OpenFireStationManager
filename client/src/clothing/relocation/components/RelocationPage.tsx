import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { relocationMutation } from "#/clothing/relocation/service/relocationQueries"
import { useRelocationWizard } from "#/clothing/relocation/useRelocationWizard"
import ConfirmButton from "#/clothing/wizard/ConfirmButton"
import { containsItem } from "#/clothing/wizard/containsItem"
import FocusFrame from "#/clothing/wizard/FocusFrame"
import LocationSelector from "#/clothing/wizard/LocationSelector"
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

export default function RelocationPage() {
  const wizard = useRelocationWizard()
  const { step, items, targetLocationId } = wizard.state
  const navigate = useNavigate()
  const showSubmitError = useSubmitErrorToast()
  const { options } = useLocationOptions()
  const { mutateAsync: relocate, isPending } = useMutation(
    relocationMutation(useQueryClient()),
  )
  const targetName = labelOfOption(options, targetLocationId)

  async function handleSubmit() {
    if (targetLocationId === null) return
    try {
      await relocate({
        targetLocationId,
        itemIds: items.map((item) => item.clothingItem.id),
      })
      wizard.submitOk()
    } catch {
      showSubmitError()
    }
  }

  const leave = () => void navigate({ to: "/pool-clothing" })
  const frame = {
    title: "Umlagerung",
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
          question="Wohin umlagern?"
          primary={
            <NextButton
              isDisabled={targetLocationId === null}
              onClick={() => {
                if (targetLocationId !== null) {
                  wizard.selectTarget(targetLocationId)
                }
              }}
            />
          }
        >
          <LocationSelector
            label="Standort"
            options={options}
            selectedId={targetLocationId}
            onSelect={wizard.selectTarget}
          />
        </FocusFrame>
      </RenderIf>

      <RenderIf when={step === 2}>
        <FocusFrame
          {...frame}
          question="Kleidung scannen"
          primary={
            <NextButton
              isDisabled={items.length === 0}
              onClick={wizard.advanceToReview}
            />
          }
        >
          <ScanZone
            onItem={wizard.addItem}
            destinationOf={(item) =>
              containsItem(items, item) ? "Erfasst" : undefined
            }
          />
          <RecordedItemList
            title="Erfasste Kleidung"
            items={items}
            onRemove={wizard.removeItem}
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
              isDisabled={items.length === 0}
              onClick={() => void handleSubmit()}
            />
          }
        >
          <ReviewBlock
            title="Umlagerung"
            summary={`${countLabel(items.length)} in ${targetName}`}
            items={items}
            emptyText="Keine Kleidung ausgewählt."
          />
        </FocusFrame>
      </RenderIf>

      <RenderIf when={step === 4}>
        <SuccessScreen
          title="Umlagerung abgeschlossen"
          message={`Neuer Standort: ${targetName}`}
          counts={[{ label: "Umgelagert", count: items.length }]}
          restartLabel="Neue Umlagerung starten"
          onLeave={leave}
          onRestart={wizard.reset}
        />
      </RenderIf>
    </>
  )
}
