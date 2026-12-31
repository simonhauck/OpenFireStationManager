import type { ScreenId } from "@lab/protocol"
import { Checkout } from "./Checkout"
import { Dashboard } from "./Dashboard"
import { Items } from "./Items"
import { Management } from "./Management"
import { Return } from "./Return"
import { Shell } from "./Shell"

export default function Variant({ screen }: { screen: ScreenId }) {
  switch (screen) {
    case "checkout":
      return <Checkout />
    case "return-wash":
      return <Return key="WAESCHE" returnTarget="WAESCHE" />
    case "return-pool":
      return <Return key="POOL" returnTarget="POOL" />
    default:
      return (
        <Shell screen={screen}>
          {(screen === "dashboard" || screen === "pool") && <Dashboard />}
          {screen === "management" && <Management />}
          {screen === "items" && <Items />}
        </Shell>
      )
  }
}
