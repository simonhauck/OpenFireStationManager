import type { ScreenId } from "@lab/protocol"
import { Checkout } from "./Checkout"
import { Dashboard } from "./Dashboard"
import { Items } from "./Items"
import { Management } from "./Management"
import { Pool } from "./Pool"
import { Return } from "./Return"
import { Shell } from "./Shell"

function Screen({ screen }: { screen: ScreenId }) {
  switch (screen) {
    case "dashboard":
      return <Dashboard />
    case "pool":
      return <Pool />
    case "management":
      return <Management />
    case "items":
      return <Items />
    case "checkout":
      return <Checkout />
    case "return-wash":
      return <Return key="wash" returnTarget="WAESCHE" />
    case "return-pool":
      return <Return key="pool" returnTarget="POOL" />
  }
}

export default function Variant({ screen }: { screen: ScreenId }) {
  return (
    <Shell screen={screen}>
      {/* Fixed height, so tables and the phone bar can fill the screen. */}
      <div
        className={
          screen === "checkout" || screen.startsWith("return")
            ? "flex h-full flex-col"
            : "h-full"
        }
      >
        <Screen screen={screen} />
      </div>
    </Shell>
  )
}
