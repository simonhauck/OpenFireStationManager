import { List } from "@astryxdesign/core/List"
import type { CheckoutFlow } from "#/clothing/checkout/combined/useCheckoutFlow"
import ClothingItemCheckRow from "#/clothing/components/shared/ClothingItemCheckRow"
import ClothingItemRow from "#/clothing/components/shared/ClothingItemRow"
import ItemList from "#/clothing/wizard/ItemList"
import ItemOriginToken from "#/clothing/wizard/ItemOriginToken"
import MoveItemButton from "#/clothing/wizard/MoveItemButton"
import RenderIf from "#/components/base/RenderIf"

interface ReturnListProps {
  flow: CheckoutFlow
  isTitleShown?: boolean
}

/** What is in the Spind, ticked when it goes back, plus returns from elsewhere. */
export default function ReturnList({ flow, isTitleShown }: ReturnListProps) {
  const { lockerItems, foreignReturnItems, lockerName } = flow
  const { returnItemIds } = flow.state
  const isEmpty = lockerItems.length === 0 && foreignReturnItems.length === 0

  return (
    <ItemList
      title="Rückgabe"
      count={returnItemIds.size}
      isTitleShown={isTitleShown}
    >
      <RenderIf when={isEmpty}>
        <p className="text-secondary p-4">Keine Kleidung im Spind.</p>
      </RenderIf>

      <RenderIf when={lockerItems.length > 0}>
        <div className="p-1">
          <p className="text-secondary px-3 pt-2 text-sm">
            Alle Kleidungsstücke in {lockerName}
          </p>
          <List hasDividers>
            {lockerItems.map((item) => (
              <ClothingItemCheckRow
                key={item.clothingItem.id}
                item={item}
                isChecked={returnItemIds.has(item.clothingItem.id)}
                onCheck={() => flow.toggleReturnItem(item.clothingItem.id)}
              />
            ))}
          </List>
        </div>
      </RenderIf>

      <RenderIf when={foreignReturnItems.length > 0}>
        <h3 className="font-heading px-4 pt-3 pb-2 text-lg font-bold">
          Nicht im Spind
        </h3>
        {foreignReturnItems.map((item) => (
          <ClothingItemRow
            key={item.clothingItem.id}
            item={item}
            note={
              <RenderIf when={item.location?.type !== "POOL"}>
                <ItemOriginToken item={item} />
              </RenderIf>
            }
            actions={
              <MoveItemButton
                item={item}
                target="Ausgabe"
                onMove={flow.moveItemToTake}
              />
            }
          />
        ))}
      </RenderIf>
    </ItemList>
  )
}
