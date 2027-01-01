import type { CheckoutFlow } from "#/clothing/checkout/combined/useCheckoutFlow"
import ReviewBlock from "#/clothing/wizard/ReviewBlock"
import { countLabel } from "#/lib/countLabel"

export default function CheckoutReview({ flow }: { flow: CheckoutFlow }) {
  const { returnItems } = flow
  const { takeItems } = flow.state

  return (
    <div className="grid items-start gap-4 md:grid-cols-2">
      <ReviewBlock
        title="Ausgabe"
        summary={`${countLabel(takeItems.length)} in ${flow.lockerName}`}
        items={takeItems}
        emptyText="Keine Kleidung ausgewählt."
      />
      <ReviewBlock
        title="Rückgabe"
        summary={`${countLabel(returnItems.length)} in ${flow.washName}`}
        items={returnItems}
        emptyText="Keine Rückgabe."
      />
    </div>
  )
}
