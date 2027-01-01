import { Theme } from "@astryxdesign/core/theme"
import type { ReactNode } from "react"
import { openFireStationTheme } from "#/theme/built/open-fire-station"

/** The bar is dark in both modes, so its contents use the dark tokens. */
export default function BarScope({ children }: { children: ReactNode }) {
  return (
    <Theme theme={openFireStationTheme} mode="dark">
      {children}
    </Theme>
  )
}
