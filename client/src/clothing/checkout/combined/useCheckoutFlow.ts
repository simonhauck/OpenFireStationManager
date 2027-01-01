import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { useEffect, useMemo } from "react"
import { autoToggleReturnsByType } from "#/clothing/checkout/autoToggleReturnsByType"
import { useCheckoutWizard } from "#/clothing/checkout/combined/useCheckoutWizard"
import { selectItemsById } from "#/clothing/checkout/selectItemsById"
import { checkoutMutation } from "#/clothing/checkout/service/checkoutQueries"
import { useClothingItems } from "#/clothing/service/clothingItemsQueries"
import {
  labelOfOption,
  useLocationOptions,
} from "#/clothing/wizard/useLocationOptions"
import { useSubmitErrorToast } from "#/clothing/wizard/useSubmitErrorToast"

export type CheckoutFlow = ReturnType<typeof useCheckoutFlow>

/** The checkout wizard together with the data its steps show and book. */
export function useCheckoutFlow() {
  const wizard = useCheckoutWizard()
  const { state, reconcileSuggestedReturns } = wizard
  const navigate = useNavigate()
  const showSubmitError = useSubmitErrorToast()
  const { mutateAsync: checkout, isPending } = useMutation(
    checkoutMutation(useQueryClient()),
  )

  const { data: allItems } = useClothingItems()
  const lockers = useLocationOptions("PERSONAL")
  const washLocations = useLocationOptions("WAESCHE")

  const lockerItems = useMemo(
    () =>
      (allItems ?? []).filter(
        (item) =>
          state.targetLocationId !== null &&
          item.clothingItem.locationId === state.targetLocationId,
      ),
    [allItems, state.targetLocationId],
  )
  const returnItems = useMemo(
    () => selectItemsById(allItems ?? [], state.returnItemIds),
    [allItems, state.returnItemIds],
  )
  const suggestedReturnIds = useMemo(
    () => autoToggleReturnsByType(state.takeItems, lockerItems),
    [state.takeItems, lockerItems],
  )

  // biome-ignore lint/correctness/useExhaustiveDependencies: the dispatcher is a new function on every render but always does the same.
  useEffect(() => {
    if (state.step === 2) reconcileSuggestedReturns(suggestedReturnIds)
  }, [state.step, suggestedReturnIds])

  async function submit() {
    if (state.targetLocationId === null) return
    try {
      await checkout({
        targetLocationId: state.targetLocationId,
        takeItemIds: state.takeItems.map((item) => item.clothingItem.id),
        returnItemIds: [...state.returnItemIds],
        returnLocationId:
          state.returnItemIds.size > 0
            ? (state.returnLocationId ?? undefined)
            : undefined,
      })
      wizard.submitOk()
    } catch {
      showSubmitError()
    }
  }

  return {
    ...wizard,
    lockers,
    washLocations,
    lockerName: labelOfOption(lockers.options, state.targetLocationId),
    washName: labelOfOption(washLocations.options, state.returnLocationId),
    /** Everything recorded in the chosen Spind. */
    lockerItems,
    returnItems,
    /** Returns that are recorded somewhere other than the chosen Spind. */
    foreignReturnItems: returnItems.filter(
      (item) => item.clothingItem.locationId !== state.targetLocationId,
    ),
    isPending,
    submit,
    leave: () => void navigate({ to: "/pool-clothing" }),
  }
}
