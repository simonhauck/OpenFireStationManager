import { Tab, TabList } from "@astryxdesign/core/TabList"
import { Text } from "@astryxdesign/core/Text"
import { useState } from "react"
import ReturnList from "#/clothing/checkout/combined/ReturnList"
import TakeList from "#/clothing/checkout/combined/TakeList"
import type { CheckoutFlow } from "#/clothing/checkout/combined/useCheckoutFlow"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import ScanZone from "#/clothing/wizard/ScanZone"
import RenderIf from "#/components/base/RenderIf"
import { useIsPhone } from "#/components/base/useIsPhone"

type Side = "take" | "return"

/** Scanning sorts each piece into Ausgabe or Rückgabe by where it is now. */
export default function CheckoutSwapStep({ flow }: { flow: CheckoutFlow }) {
  const isPhone = useIsPhone()
  const [side, setSide] = useState<Side>("take")
  const { takeItems, returnItemIds, targetLocationId } = flow.state

  function handleItem(item: ResolvedClothingItem) {
    // Pieces already in the Spind can only be given back.
    if (item.clothingItem.locationId === targetLocationId) {
      flow.moveItemToReturn(item)
      setSide("return")
      return
    }
    flow.addItem(item)
    setSide(returnItemIds.has(item.clothingItem.id) ? "return" : "take")
  }

  function destinationOf({ clothingItem }: ResolvedClothingItem) {
    if (takeItems.some((item) => item.clothingItem.id === clothingItem.id)) {
      return "Ausgabe"
    }
    return returnItemIds.has(clothingItem.id) ? "Rückgabe" : undefined
  }

  return (
    <>
      <RenderIf when={!isPhone}>
        <Text color="secondary">
          Neue Kleidung landet bei Ausgabe, Kleidung aus dem Spind bei Rückgabe.
        </Text>
      </RenderIf>

      <ScanZone onItem={handleItem} destinationOf={destinationOf} />

      <RenderIf when={isPhone}>
        <div className="flex flex-col gap-3">
          <TabList
            value={side}
            onChange={(value) => setSide(value as Side)}
            layout="fill"
            size="lg"
            hasDivider
          >
            <Tab value="take" label={`Ausgabe (${takeItems.length})`} />
            <Tab value="return" label={`Rückgabe (${returnItemIds.size})`} />
          </TabList>
          {side === "take" ? (
            <TakeList flow={flow} isTitleShown={false} />
          ) : (
            <ReturnList flow={flow} isTitleShown={false} />
          )}
        </div>
      </RenderIf>

      <RenderIf when={!isPhone}>
        <div className="grid grid-cols-2 items-start gap-4">
          <TakeList flow={flow} />
          <ReturnList flow={flow} />
        </div>
      </RenderIf>
    </>
  )
}
