import MovementLocationName from "#/clothing/components/history/MovementLocationName"
import {
  formatMovedItemLabel,
  MOVEMENT_REASON_LABELS,
} from "#/clothing/components/history/movementLabels"
import ClothingItemLink from "#/clothing/components/shared/ClothingItemLink"
import type { ClothingMovement } from "#/clothing/model/clothingMovements"
import FormattedDate from "#/components/base/FormattedDate"
import PhoneRow from "#/components/base/PhoneRow"

interface MovementPhoneRowProps {
  movement: ClothingMovement
  showItem: boolean
}

export default function MovementPhoneRow({
  movement,
  showItem,
}: MovementPhoneRowProps) {
  const reason = MOVEMENT_REASON_LABELS[movement.reason]

  return (
    <PhoneRow
      title={
        showItem ? (
          <ClothingItemLink clothingItemId={movement.item.id}>
            {formatMovedItemLabel(movement.item)}
          </ClothingItemLink>
        ) : (
          reason
        )
      }
      details={[
        <span key="locations" className="text-primary">
          <MovementLocationName location={movement.from} />
          <span aria-hidden="true"> → </span>
          <span className="sr-only"> nach </span>
          <MovementLocationName location={movement.to} />
        </span>,
        <span key="record">
          {showItem ? `${reason} · ` : ""}
          <FormattedDate value={movement.performedAt} showTime /> ·{" "}
          {movement.performedBy}
        </span>,
      ]}
    />
  )
}
