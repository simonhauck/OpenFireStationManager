import { Button } from "@astryxdesign/core/Button"
import { IconButton } from "@astryxdesign/core/IconButton"
import { useLocation } from "@tanstack/react-router"
import { Moon, Sun } from "lucide-react"
import { loginUrl } from "#/api/auth.utils"
import { useThemeMode } from "#/theme/AppThemeProvider"

/** Bar actions while nobody is signed in. */
export default function GuestActions() {
  const location = useLocation()
  const { mode, toggleMode } = useThemeMode()
  const ThemeIcon = mode === "dark" ? Sun : Moon
  const themeLabel = mode === "dark" ? "Helles Design" : "Dunkles Design"
  const returnTo = ["/", "/login"].includes(location.pathname)
    ? "/dashboard"
    : location.href

  return (
    <div className="flex items-center gap-2">
      <div className="hidden sm:block">
        <IconButton
          label={themeLabel}
          tooltip={themeLabel}
          variant="ghost"
          icon={<ThemeIcon className="size-5" aria-hidden="true" />}
          onClick={toggleMode}
        />
      </div>
      <Button label="Anmelden" variant="primary" href={loginUrl(returnTo)} />
    </div>
  )
}
