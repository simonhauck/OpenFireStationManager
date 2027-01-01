import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import InventoryDiff from "#/clothing/inventory-reconciliation/components/InventoryDiff"
import {
  inventoryReconciliationExecuteMutation,
  inventoryReconciliationPreviewQuery,
} from "#/clothing/inventory-reconciliation/service/inventoryReconciliationQueries"
import { useInventoryReconciliationWizard } from "#/clothing/inventory-reconciliation/useInventoryReconciliationWizard"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import ConfirmButton from "#/clothing/wizard/ConfirmButton"
import { containsItem } from "#/clothing/wizard/containsItem"
import FocusFrame from "#/clothing/wizard/FocusFrame"
import ItemOriginToken from "#/clothing/wizard/ItemOriginToken"
import LocationSelector from "#/clothing/wizard/LocationSelector"
import NextButton from "#/clothing/wizard/NextButton"
import RecordedItemList from "#/clothing/wizard/RecordedItemList"
import ScanZone from "#/clothing/wizard/ScanZone"
import SuccessScreen from "#/clothing/wizard/SuccessScreen"
import {
  labelOfOption,
  useLocationOptions,
} from "#/clothing/wizard/useLocationOptions"
import { useSubmitErrorToast } from "#/clothing/wizard/useSubmitErrorToast"
import RenderIf from "#/components/base/RenderIf"

export default function InventoryReconciliationPage() {
  const wizard = useInventoryReconciliationWizard()
  const { step, scannedItems, locationId } = wizard.state
  const navigate = useNavigate()
  const showSubmitError = useSubmitErrorToast()
  const { options } = useLocationOptions()
  const diffQuery = useQuery({
    ...inventoryReconciliationPreviewQuery(locationId ?? 0, {
      scannedItemIds: scannedItems.map((item) => item.clothingItem.id),
    }),
    enabled: step === 3 && locationId !== null,
  })
  const { mutateAsync: execute, isPending } = useMutation(
    inventoryReconciliationExecuteMutation(useQueryClient()),
  )

  async function handleSubmit() {
    if (!diffQuery.data || locationId === null) return
    try {
      await execute({ locationId, body: diffQuery.data })
      wizard.submitOk()
    } catch {
      showSubmitError()
    }
  }

  const leave = () => void navigate({ to: "/pool-clothing" })
  const frame = {
    title: "Inventarisierung",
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
          question="Welchen Standort prüfen?"
          primary={
            <NextButton
              isDisabled={locationId === null}
              onClick={() => {
                if (locationId !== null) wizard.selectLocation(locationId)
              }}
            />
          }
        >
          <LocationSelector
            label="Standort"
            options={options}
            selectedId={locationId}
            onSelect={wizard.selectLocation}
          />
        </FocusFrame>
      </RenderIf>

      <RenderIf when={step === 2}>
        <FocusFrame
          {...frame}
          question="Alles scannen, was hier liegt"
          primary={<NextButton onClick={wizard.advanceToDiff} />}
        >
          <ScanZone
            onItem={wizard.addItem}
            destinationOf={(item) =>
              containsItem(scannedItems, item) ? "Erfasst" : undefined
            }
          />
          <RecordedItemList
            title="Erfasste Kleidung"
            items={scannedItems}
            renderNote={(item) => (
              <RecordedElsewhere item={item} locationId={locationId} />
            )}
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
              isDisabled={diffQuery.data === undefined}
              onClick={() => void handleSubmit()}
            />
          }
        >
          <InventoryDiff diff={diffQuery.data} isError={diffQuery.isError} />
        </FocusFrame>
      </RenderIf>

      <RenderIf when={step === 4}>
        <SuccessScreen
          title="Inventarisierung abgeschlossen"
          message={`Der Bestand von ${labelOfOption(options, locationId)} ist aktualisiert.`}
          counts={[{ label: "Gescannt", count: scannedItems.length }]}
          restartLabel="Neue Inventarisierung starten"
          onLeave={leave}
          onRestart={wizard.reset}
        />
      </RenderIf>
    </>
  )
}

interface RecordedElsewhereProps {
  item: ResolvedClothingItem
  locationId: number | null
}

/** Warns that a piece on site is recorded at another location. */
function RecordedElsewhere({ item, locationId }: RecordedElsewhereProps) {
  const isElsewhere = item.location != null && item.location.id !== locationId

  return (
    <RenderIf when={isElsewhere}>
      <ItemOriginToken item={item} />
    </RenderIf>
  )
}
