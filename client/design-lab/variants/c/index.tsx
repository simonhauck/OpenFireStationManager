import type { ScreenId } from "@lab/protocol"
import { Checkout } from "@lab/variants/c/Checkout"
import { Dashboard } from "@lab/variants/c/Dashboard"
import { Items } from "@lab/variants/c/Items"
import { Management } from "@lab/variants/c/Management"
import { Pool } from "@lab/variants/c/Pool"
import { Return } from "@lab/variants/c/Return"
import { Shell } from "@lab/variants/c/Shell"

const SCREEN = {
  dashboard: () => <Dashboard />,
  pool: () => <Pool />,
  management: () => <Management />,
  items: () => <Items />,
  checkout: () => <Checkout />,
  "return-wash": () => <Return key="WAESCHE" target="WAESCHE" />,
  "return-pool": () => <Return key="POOL" target="POOL" />,
} satisfies Record<ScreenId, () => React.ReactNode>

export default function Variant({ screen }: { screen: ScreenId }) {
  return <Shell screen={screen}>{SCREEN[screen]()}</Shell>
}
