import { IconButton } from "@astryxdesign/core/IconButton"
import { Moon, Sun } from "lucide-react"
import { useThemeMode } from "#/theme/AppThemeProvider"

/** Named after the design it switches to. */
export default function ThemeSwitch() {
  const { mode, toggleMode } = useThemeMode()
  const isDark = mode === "dark"
  const label = isDark ? "Helles Design" : "Dunkles Design"
  const ModeIcon = isDark ? Sun : Moon

  return (
    <IconButton
      label={label}
      tooltip={label}
      variant="ghost"
      size="lg"
      icon={<ModeIcon className="size-5" aria-hidden="true" />}
      onClick={toggleMode}
    />
  )
}
