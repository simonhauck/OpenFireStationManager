import { useToast } from "@astryxdesign/core/Toast"
import { labNavigate } from "@lab/frame/labStore"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import { autoToggleReturnsByType } from "#/clothing/checkout/autoToggleReturnsByType"
import {
  type UseCheckoutWizardReturn,
  useCheckoutWizard,
} from "#/clothing/checkout/combined/useCheckoutWizard"
import { selectItemsById } from "#/clothing/checkout/selectItemsById"
import { checkoutMutation } from "#/clothing/checkout/service/checkoutQueries"
import { formatClothingLocationLabel } from "#/clothing/components/shared/clothingLocationLabel"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import type { ClothingLocation } from "#/clothing/model/clothingLocations"
import { returnMutation } from "#/clothing/return/service/returnQueries"
import {
  type UseReturnWizardReturn,
  useReturnWizard,
} from "#/clothing/return/useReturnWizard"
import { useClothingItems } from "#/clothing/service/clothingItemsQueries"
import { getAllClothingLocationsQuery } from "#/clothing/service/clothingLocationsQueries"
import { useMemberNameLookup } from "#/members/service/memberQueries"

export type ReturnTarget = "WAESCHE" | "POOL"

const FlowContext = createContext<{
  checkout: UseCheckoutWizardReturn
  returns: Record<ReturnTarget, UseReturnWizardReturn>
} | null>(null)

/**
 * Holds the production wizard reducers above the variants, so switching from
 * A to B keeps the locker, the scanned pieces and the current step.
 */
export function FlowProvider({ children }: { children: ReactNode }) {
  const checkout = useCheckoutWizard()
  const wash = useReturnWizard()
  const pool = useReturnWizard()
  return (
    <FlowContext.Provider
      value={{ checkout, returns: { WAESCHE: wash, POOL: pool } }}
    >
      {children}
    </FlowContext.Provider>
  )
}

function useFlowContext() {
  const context = useContext(FlowContext)
  if (!context) throw new Error("FlowProvider is missing")
  return context
}

export interface LocationOption {
  value: string
  label: string
  location: ClothingLocation
  /** Name of the linked Mitglied, if any. */
  memberName: string | undefined
}

/** Locations of one type as picker options, labelled as in production. */
export function useLocationOptions(
  type: ClothingLocation["type"],
): LocationOption[] {
  const { data } = useQuery(getAllClothingLocationsQuery())
  const memberName = useMemberNameLookup()
  return (data ?? [])
    .filter((location) => location.type === type)
    .map((location) => {
      const name = memberName(location.memberId)
      return {
        value: String(location.id),
        label: formatClothingLocationLabel(location, name),
        location,
        memberName: name,
      }
    })
}

export function useLocationLabel() {
  const memberName = useMemberNameLookup()
  return (location: ClothingLocation | undefined) =>
    location
      ? formatClothingLocationLabel(location, memberName(location.memberId))
      : "Kein Standort"
}

function useSubmitError() {
  const showToast = useToast()
  return () =>
    showToast({
      body: "Fehler beim Abschließen des Vorgangs. Bitte erneut versuchen.",
      type: "error",
      isAutoHide: true,
    })
}

/**
 * "Klamotten tauschen". Steps as in production:
 * 1 Spind wählen, 2 Kleidung scannen, 3 Wäsche-Ziel wählen (only with
 * returns), 4 Überprüfen, 5 Bestätigen (done).
 */
export function useCheckoutFlow() {
  const { checkout: wizard } = useFlowContext()
  const { state } = wizard
  const queryClient = useQueryClient()
  const mutation = useMutation(checkoutMutation(queryClient))
  const onError = useSubmitError()
  const { data: allItems } = useClothingItems()
  const lockers = useLocationOptions("PERSONAL")
  const washLocations = useLocationOptions("WAESCHE")

  const lockerItems = useMemo(
    () =>
      (allItems ?? []).filter(
        (i) =>
          state.targetLocationId !== null &&
          i.clothingItem.locationId === state.targetLocationId,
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
  const { reconcileSuggestedReturns } = wizard
  useEffect(() => {
    if (state.step === 2) reconcileSuggestedReturns(suggestedReturnIds)
  })

  const target = lockers.find((l) => l.location.id === state.targetLocationId)
  const wash = washLocations.find(
    (l) => l.location.id === state.returnLocationId,
  )

  return {
    ...wizard,
    lockers,
    washLocations,
    /** The chosen Spind / Wäschekorb as option, undefined until chosen. */
    target,
    wash,
    takeItems: state.takeItems,
    /** Everything recorded in the chosen Spind (rows with a checkbox). */
    lockerItems,
    /** Effective returns, from the Spind and elsewhere. */
    returnItems,
    /** Returns not recorded in the chosen Spind ("Nicht im Spind"). */
    foreignReturnItems: returnItems.filter(
      (i) => i.clothingItem.locationId !== state.targetLocationId,
    ),
    /** Pre-ticked because a piece of the same type is being taken. */
    suggestedReturnIds,
    canAdvance: state.takeItems.length > 0 || state.returnItemIds.size > 0,
    needsWash: state.returnItemIds.size > 0,
    /** Sorts a scanned/searched piece into Ausgabe or Rückgabe. */
    handleResolved(item: ResolvedClothingItem) {
      if (item.clothingItem.locationId === state.targetLocationId) {
        wizard.moveItemToReturn(item)
      } else {
        wizard.addItem(item)
      }
    },
    isPending: mutation.isPending,
    async submit() {
      if (state.targetLocationId === null) return
      try {
        await mutation.mutateAsync({
          targetLocationId: state.targetLocationId,
          takeItemIds: state.takeItems.map((i) => i.clothingItem.id),
          returnItemIds: [...state.returnItemIds],
          returnLocationId:
            state.returnItemIds.size > 0
              ? (state.returnLocationId ?? undefined)
              : undefined,
        })
        wizard.submitOk()
      } catch {
        onError()
      }
    },
    /** "Abbrechen" and "Zur Übersicht": forget everything, leave the flow. */
    leave() {
      wizard.reset()
      labNavigate("/pool-clothing")
    },
  }
}

/**
 * "Klamotten in die Wäsche geben" / "Klamotten in den Pool geben". Steps:
 * 1 Kleidung auswählen, 2 Ziel wählen, 3 Überprüfen, 4 Bestätigen (done).
 */
export function useReturnFlow(returnTarget: ReturnTarget) {
  const wizard = useFlowContext().returns[returnTarget]
  const { state } = wizard
  const queryClient = useQueryClient()
  const mutation = useMutation(returnMutation(queryClient))
  const onError = useSubmitError()
  const targets = useLocationOptions(returnTarget)
  const lockers = useLocationOptions("PERSONAL")

  return {
    ...wizard,
    title:
      returnTarget === "POOL"
        ? "Klamotten in den Pool geben"
        : "Klamotten in die Wäsche geben",
    returnItems: state.returnItems,
    targets,
    target: targets.find((t) => t.location.id === state.returnLocationId),
    lockers,
    isPending: mutation.isPending,
    async submit() {
      try {
        await mutation.mutateAsync({
          targetLocationId: undefined,
          takeItemIds: [],
          returnItemIds: state.returnItems.map((i) => i.clothingItem.id),
          returnLocationId: state.returnLocationId,
        })
        wizard.submitOk()
      } catch {
        onError()
      }
    },
    leave() {
      wizard.reset()
      labNavigate("/pool-clothing")
    },
  }
}

const SUCCESS_REDIRECT_SECONDS = 15

/** Countdown of the success step; calls `onElapsed` when it reaches zero. */
export function useSuccessRedirect(onElapsed: () => void): number {
  const [secondsLeft, setSecondsLeft] = useState(SUCCESS_REDIRECT_SECONDS)
  useEffect(() => {
    if (secondsLeft <= 0) {
      onElapsed()
      return
    }
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => clearTimeout(id)
  }, [secondsLeft, onElapsed])
  return secondsLeft
}
