import { Avatar } from "@astryxdesign/core/Avatar"
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu"
import { useMediaQuery } from "@astryxdesign/core/hooks"
import { IconButton } from "@astryxdesign/core/IconButton"
import { Link } from "@astryxdesign/core/Link"
import { MobileNav } from "@astryxdesign/core/MobileNav"
import { SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav"
import { Text } from "@astryxdesign/core/Text"
import { TopNav, TopNavHeading, TopNavItem } from "@astryxdesign/core/TopNav"
import { labNavigate, patchLabState, useLabState } from "@lab/frame/labStore"
import type { ScreenId } from "@lab/protocol"
import { SHELL } from "@lab/variants/c/parts"
import { useQuery } from "@tanstack/react-query"
import { LogOut, Menu, Moon, Sun } from "lucide-react"
import { type ReactNode, useState } from "react"
import { meQuery } from "#/api/auth.queries"

const NAV = [
  { label: "Pool Klamotten", href: "/pool-clothing" },
  { label: "Klamotten Management", href: "/clothing-management" },
  { label: "Mitglieder", href: "/members" },
  { label: "Nutzer Management", href: "/user-management" },
  { label: "Admin Einstellungen", href: "/admin/settings" },
]

function sectionOf(screen: ScreenId): string | undefined {
  if (screen === "dashboard") return undefined
  if (screen === "management" || screen === "items") {
    return "/clothing-management"
  }
  return "/pool-clothing"
}

export function Shell({
  screen,
  children,
}: {
  screen: ScreenId
  children: ReactNode
}) {
  const isWide = useMediaQuery("(min-width: 1024px)")
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { mode } = useLabState()
  const { data } = useQuery(meQuery())
  const user = data?.user
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ")
  const selected = sectionOf(screen)
  const themeLabel =
    mode === "dark"
      ? "Dunkles Design aktiv. Klicken für helles Design."
      : "Helles Design aktiv. Klicken für dunkles Design."

  return (
    <div className="flex min-h-dvh flex-col bg-(--color-background-body)">
      <header className="border-b border-border">
        <div className={SHELL}>
          <TopNav
            label="Hauptnavigation"
            className="!border-0 !px-0"
            heading={
              <div className="flex items-center gap-1">
                {!isWide && (
                  <IconButton
                    label="Navigation öffnen"
                    variant="ghost"
                    className="-ml-3"
                    icon={<Menu className="size-5" aria-hidden="true" />}
                    onClick={() => setIsMenuOpen(true)}
                  />
                )}
                <TopNavHeading
                  heading="OpenFireStationManager"
                  headingHref="/dashboard"
                  className="!px-0"
                />
              </div>
            }
            startContent={
              isWide
                ? NAV.map((item) => (
                    <TopNavItem
                      key={item.href}
                      label={item.label}
                      href={item.href}
                      isSelected={selected === item.href}
                      size="sm"
                      className={
                        selected === item.href
                          ? "!bg-transparent !px-2 !text-(--color-text-accent) underline decoration-1 underline-offset-8"
                          : "!px-2"
                      }
                    />
                  ))
                : undefined
            }
            endContent={
              <div className="flex items-center gap-2">
                <IconButton
                  label={themeLabel}
                  tooltip={themeLabel}
                  variant="ghost"
                  icon={
                    mode === "dark" ? (
                      <Sun className="size-4" aria-hidden="true" />
                    ) : (
                      <Moon className="size-4" aria-hidden="true" />
                    )
                  }
                  onClick={() =>
                    patchLabState({ mode: mode === "dark" ? "light" : "dark" })
                  }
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
                      title: user?.username
                        ? `${fullName} (${user.username})`
                        : fullName,
                      items: [
                        {
                          label: "Abmelden",
                          icon: <LogOut className="size-4" />,
                          onClick: () => labNavigate("/logout"),
                        },
                      ],
                    },
                  ]}
                />
              </div>
            }
          />
        </div>
      </header>

      {!isWide && (
        <MobileNav
          isOpen={isMenuOpen}
          onOpenChange={setIsMenuOpen}
          label="Navigation"
          header={<Text weight="medium">OpenFireStationManager</Text>}
        >
          <SideNavSection title="Navigation" isHeaderHidden>
            {[{ label: "Startseite", href: "/dashboard" }, ...NAV].map(
              (item) => (
                <SideNavItem
                  key={item.href}
                  label={item.label}
                  href={item.href}
                  isSelected={
                    (selected ?? "/dashboard") === item.href &&
                    item.href !== undefined
                  }
                  onClick={() => setIsMenuOpen(false)}
                />
              ),
            )}
          </SideNavSection>
        </MobileNav>
      )}

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border">
        <div
          className={`${SHELL} flex flex-wrap items-center gap-x-3 py-3 sm:gap-x-5 sm:py-4`}
        >
          <Text type="supporting">
            &copy; {new Date().getFullYear()} Simon Hauck
          </Text>
          {[
            { label: "Impressum", href: "/impressum" },
            { label: "Datenschutz", href: "/privacy-policy" },
            {
              label: "GitHub",
              href: "https://github.com/simonhauck/OpenFireStationManager",
            },
          ].map((link) => (
            <Link
              key={link.label}
              href={link.href}
              type="supporting"
              color="secondary"
              className="inline-flex min-h-11 items-center sm:min-h-0"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </footer>
    </div>
  )
}
