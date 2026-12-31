import type { ScreenId } from "@lab/protocol"

export default function Variant({ screen }: { screen: ScreenId }) {
  return <p>{screen}</p>
}
