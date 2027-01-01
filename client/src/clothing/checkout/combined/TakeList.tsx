import type { CheckoutFlow } from "#/clothing/checkout/combined/useCheckoutFlow"
import ClothingItemRow from "#/clothing/components/shared/ClothingItemRow"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import ItemList from "#/clothing/wizard/ItemList"
import ItemOriginToken from "#/clothing/wizard/ItemOriginToken"
import MoveItemButton from "#/clothing/wizard/MoveItemButton"
import RemoveItemButton from "#/clothing/wizard/RemoveItemButton"
import RenderIf from "#/components/base/RenderIf"

interface TakeListProps {
  flow: CheckoutFlow
  isTitleShown?: boolean
}

/** The pieces that go into the Spind. */
export default function TakeList({ flow, isTitleShown }: TakeListProps) {
  const { takeItems } = flow.state

  return (
    <ItemList
      title="Ausgabe"
      count={takeItems.length}
      isTitleShown={isTitleShown}
    >
      <RenderIf when={takeItems.length === 0}>
        <p className="text-secondary p-4">
          Noch nichts erfasst. Scanne Kleidung zum Mitnehmen.
        </p>
      </RenderIf>
      {takeItems.map((item) => (
        <ClothingItemRow
          key={item.clothingItem.id}
          item={item}
          note={<UnexpectedOrigin item={item} />}
          actions={
            <>
              <MoveItemButton
                item={item}
                target="Rückgabe"
                onMove={flow.moveItemToReturn}
              />
              <RemoveItemButton item={item} onRemove={flow.removeItem} />
            </>
          }
        />
      ))}
    </ItemList>
  )
}

/** New clothing should come from the pool, so any other origin stands out. */
function UnexpectedOrigin({ item }: { item: ResolvedClothingItem }) {
  return (
    <RenderIf when={item.location?.type !== "POOL"}>
      <ItemOriginToken item={item} />
    </RenderIf>
  )
}
