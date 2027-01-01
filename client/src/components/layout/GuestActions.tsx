import { Button } from "@astryxdesign/core/Button"
import { useLocation } from "@tanstack/react-router"
import { loginUrl } from "#/api/auth.utils"
import ThemeSwitch from "./ThemeSwitch"

/** Bar actions while nobody is signed in. */
export default function GuestActions() {
  const location = useLocation()
  const returnTo = ["/", "/login"].includes(location.pathname)
    ? "/dashboard"
    : location.href

  return (
    <div className="flex items-center gap-2">
      <div className="hidden sm:block">
        <ThemeSwitch />
      </div>
      <Button label="Anmelden" variant="primary" href={loginUrl(returnTo)} />
    </div>
  )
}
