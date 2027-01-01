import CheckoutReview from "#/clothing/checkout/combined/CheckoutReview"
import CheckoutSwapStep from "#/clothing/checkout/combined/CheckoutSwapStep"
import { useCheckoutFlow } from "#/clothing/checkout/combined/useCheckoutFlow"
import ConfirmButton from "#/clothing/wizard/ConfirmButton"
import FocusFrame from "#/clothing/wizard/FocusFrame"
import LocationSelector from "#/clothing/wizard/LocationSelector"
import LocationTiles from "#/clothing/wizard/LocationTiles"
import MissingLocations from "#/clothing/wizard/MissingLocations"
import NextButton from "#/clothing/wizard/NextButton"
import SuccessScreen from "#/clothing/wizard/SuccessScreen"
import RenderIf from "#/components/base/RenderIf"

export default function CheckoutPage() {
  const flow = useCheckoutFlow()
  const { state, lockers, washLocations } = flow

  const frame = {
    title: "Klamotten tauschen",
    step: state.step,
    stepCount: 5,
    onCancel: flow.leave,
    onBack: state.step === 1 ? flow.leave : flow.goBack,
  }

  return (
    <>
      <RenderIf when={state.step === 1}>
        <FocusFrame
          {...frame}
          question="Für welchen Spind?"
          primary={
            <NextButton
              isDisabled={state.targetLocationId === null}
              onClick={() => flow.goToStep(2)}
            />
          }
        >
          {!lockers.isPending && lockers.options.length === 0 ? (
            <MissingLocations title="Kein Spind eingerichtet." />
          ) : (
            <LocationSelector
              label="Spind"
              options={lockers.options}
              selectedId={state.targetLocationId}
              onSelect={flow.selectTarget}
            />
          )}
        </FocusFrame>
      </RenderIf>

      <RenderIf when={state.step === 2}>
        <FocusFrame
          {...frame}
          question="Kleidung scannen"
          primary={
            <NextButton
              isDisabled={
                state.takeItems.length === 0 && state.returnItemIds.size === 0
              }
              onClick={flow.advanceFromSwap}
            />
          }
        >
          <CheckoutSwapStep flow={flow} />
        </FocusFrame>
      </RenderIf>

      <RenderIf when={state.step === 3}>
        <FocusFrame
          {...frame}
          question="In welchen Wäschekorb?"
          primary={
            <NextButton
              isDisabled={state.returnLocationId === null}
              onClick={() => flow.goToStep(4)}
            />
          }
        >
          {!washLocations.isPending && washLocations.options.length === 0 ? (
            <MissingLocations title="Keine Wäsche-Standorte gefunden." />
          ) : (
            <LocationTiles
              kind="WAESCHE"
              options={washLocations.options}
              selectedId={state.returnLocationId}
              onSelect={flow.selectWashLocation}
            />
          )}
        </FocusFrame>
      </RenderIf>

      <RenderIf when={state.step === 4}>
        <FocusFrame
          {...frame}
          question="Alles richtig?"
          isBackDisabled={flow.isPending}
          primary={
            <ConfirmButton
              isPending={flow.isPending}
              onClick={() => void flow.submit()}
            />
          }
        >
          <CheckoutReview flow={flow} />
        </FocusFrame>
      </RenderIf>

      <RenderIf when={state.step === 5}>
        <SuccessScreen
          title="Vorgang abgeschlossen"
          message="Die Ausgabe wurde erfolgreich abgeschlossen. Alle Kleidungsstücke wurden korrekt verbucht."
          counts={[
            { label: "Ausgabe", count: state.takeItems.length },
            { label: "Rückgabe", count: state.returnItemIds.size },
          ]}
          restartLabel="Neuen Vorgang starten"
          onLeave={flow.leave}
          onRestart={flow.reset}
        />
      </RenderIf>
    </>
  )
}
