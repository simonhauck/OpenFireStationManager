import { Avatar } from "@astryxdesign/core/Avatar"
import { Button } from "@astryxdesign/core/Button"
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu"
import { useQuery } from "@tanstack/react-query"
import { useLocation } from "@tanstack/react-router"
import { LogOut } from "lucide-react"
import { useRef } from "react"
import { meQuery } from "#/api/auth.queries"
import { LOGOUT_ENDPOINT, loginUrl } from "#/api/auth.utils"

export default function AuthButton() {
  const { data, isError } = useQuery(meQuery())
  const location = useLocation()
  const logoutForm = useRef<HTMLFormElement>(null)
  const isAuthenticated = data?.authenticated === true && !isError
  const user = data?.user

  // A form POST, because fetch cannot follow the redirect to the provider's logout page.
  function handleLogout() {
    logoutForm.current?.submit()
  }

  if (!isAuthenticated) {
    const returnTo = ["/", "/login"].includes(location.pathname)
      ? "/dashboard"
      : location.href
    return (
      <Button
        label="Anmelden"
        variant="primary"
        size="sm"
        href={loginUrl(returnTo)}
      />
    )
  }

  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ")
  const menuTitle = user?.username ? `${fullName} (${user.username})` : fullName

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
          <Avatar
            {...triggerProps}
            name={fullName}
            alt={`Benutzermenü für ${fullName}`}
            size={32}
            tooltip={false}
          />
        )}
        items={[
          {
            type: "section",
            title: menuTitle,
            items: [
              {
                label: "Abmelden",
                icon: <LogOut className="size-4" />,
                variant: "destructive",
                onClick: handleLogout,
              },
            ],
          },
        ]}
      />
    </>
  )
}
