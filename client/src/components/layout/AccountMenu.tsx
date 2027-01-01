import { Avatar } from "@astryxdesign/core/Avatar"
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu"
import { LogOut, Moon, Sun } from "lucide-react"
import { useRef } from "react"
import { LOGOUT_ENDPOINT } from "#/api/auth.utils"
import { useCurrentUser } from "#/api/useCurrentUser"
import { useThemeMode } from "#/theme/AppThemeProvider"
import { accountLinksFor } from "./navigation"

export default function AccountMenu() {
  const { fullName, username, roles } = useCurrentUser()
  const { mode, toggleMode } = useThemeMode()
  const logoutForm = useRef<HTMLFormElement>(null)
  const isDark = mode === "dark"

  // A form POST, because fetch cannot follow the redirect to the provider's logout page.
  function handleLogout() {
    logoutForm.current?.submit()
  }

  return (
    <>
      <form
        ref={logoutForm}
        method="post"
        action={LOGOUT_ENDPOINT}
        className="hidden"
        aria-hidden="true"
      />
      <DropdownMenu
        alignment="end"
        hasChevron={false}
        renderTrigger={(triggerProps) => (
          <button
            {...triggerProps}
            type="button"
            aria-label={`Benutzermenü für ${fullName}`}
            className="flex size-11 cursor-pointer items-center justify-center rounded-full"
          >
            <Avatar name={fullName} size={36} tooltip={false} />
          </button>
        )}
        items={[
          {
            type: "section",
            title: username ? `${fullName} (${username})` : fullName,
            items: [
              ...accountLinksFor(roles).map(
                ({ title, href, icon: LinkIcon }) => ({
                  label: title,
                  href,
                  icon: <LinkIcon className="size-4" />,
                }),
              ),
              {
                label: isDark ? "Helles Design" : "Dunkles Design",
                icon: isDark ? (
                  <Sun className="size-4" />
                ) : (
                  <Moon className="size-4" />
                ),
                onClick: toggleMode,
              },
              {
                label: "Abmelden",
                icon: <LogOut className="size-4" />,
                onClick: handleLogout,
              },
            ],
          },
        ]}
      />
    </>
  )
}
