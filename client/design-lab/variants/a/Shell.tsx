import { Avatar } from "@astryxdesign/core/Avatar"
import { BottomSheet } from "@astryxdesign/core/BottomSheet"
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu"
import { Heading } from "@astryxdesign/core/Heading"
import { useLinkComponent } from "@astryxdesign/core/Link"
import { List, ListItem } from "@astryxdesign/core/List"
import { useToast } from "@astryxdesign/core/Toast"
import {
  TopNav,
  TopNavHeading,
  TopNavItem,
  TopNavMenu,
} from "@astryxdesign/core/TopNav"
import { Theme } from "@astryxdesign/core/theme"
import { patchLabState, useLabState } from "@lab/frame/labStore"
import type { ScreenId } from "@lab/protocol"
import { schalterTheme } from "@lab/themes/schalter"
import { useQuery } from "@tanstack/react-query"
import {
  Boxes,
  ClipboardList,
  Flame,
  House,
  LogOut,
  MapPin,
  Moon,
  Settings,
  Shirt,
  Sun,
  Tags,
  UserCog,
  Users,
  Wrench,
} from "lucide-react"
import { type ReactNode, useEffect, useState } from "react"
import { meQuery } from "#/api/auth.queries"
import { hasRequiredRole } from "#/api/auth.utils"
import Footer from "#/components/Footer"
import type { UserRole } from "#/users/model/user"
import { useIsPhone } from "./parts"

type Destination = "start" | "pool" | "admin"

function destinationOf(screen: ScreenId): Destination {
  if (screen === "dashboard") return "start"
  if (screen === "management" || screen === "items") return "admin"
  return "pool"
}

const ADMIN_LINKS: {
  title: string
  href: string
  icon: typeof Shirt
  role: UserRole
}[] = [
  {
    title: "Klamotten Management",
    href: "/clothing-management",
    icon: Boxes,
    role: "KLEIDERWART",
  },
  {
    title: "Kleidungsstücke",
    href: "/clothing-management/items",
    icon: ClipboardList,
    role: "KLEIDERWART",
  },
  {
    title: "Kleidungstypen",
    href: "/clothing-management/types",
    icon: Tags,
    role: "KLEIDERWART",
  },
  {
    title: "Standorte",
    href: "/clothing-management/locations",
    icon: MapPin,
    role: "KLEIDERWART",
  },
  { title: "Mitglieder", href: "/members", icon: Users, role: "KLEIDERWART" },
  {
    title: "Nutzer Management",
    href: "/user-management",
    icon: UserCog,
    role: "ADMIN",
  },
  {
    title: "Admin Einstellungen",
    href: "/admin/settings",
    icon: Settings,
    role: "ADMIN",
  },
]

export function useMe() {
  const { data } = useQuery(meQuery())
  const user = data?.user
  return {
    firstName: user?.firstName ?? user?.username ?? "",
    fullName: [user?.firstName, user?.lastName].filter(Boolean).join(" "),
    username: user?.username,
    roles: user?.roles ?? [],
  }
}

function AccountMenu() {
  const { fullName, username } = useMe()
  const { mode } = useLabState()
  const showToast = useToast()
  const isDark = mode === "dark"
  return (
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
            {
              label: isDark ? "Helles Design" : "Dunkles Design",
              icon: isDark ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              ),
              onClick: () => patchLabState({ mode: isDark ? "light" : "dark" }),
            },
            {
              label: "Abmelden",
              icon: <LogOut className="size-4" />,
              onClick: () =>
                showToast({ body: "Abmelden ist nicht Teil des Design-Labs." }),
            },
          ],
        },
      ]}
    />
  )
}

/** The navy bar is dark in both modes, so its contents use the dark tokens. */
export function NavyScope({ children }: { children: ReactNode }) {
  return (
    <Theme theme={schalterTheme} mode="dark">
      {children}
    </Theme>
  )
}

/** The yellow reflective stripe marks where you are, nothing else. */
function Marked({ isOn, children }: { isOn: boolean; children: ReactNode }) {
  return (
    <div className="relative flex h-16 items-center">
      {children}
      {isOn && (
        <span className="pointer-events-none absolute inset-x-2 bottom-0 h-1.5 bg-(--lab-stripe)" />
      )}
    </div>
  )
}

export function Shell({
  screen,
  children,
}: {
  screen: ScreenId
  children: ReactNode
}) {
  const isPhone = useIsPhone()
  const { roles } = useMe()
  const [isAdminOpen, setIsAdminOpen] = useState(false)
  const current = destinationOf(screen)
  const adminLinks = ADMIN_LINKS.filter((link) =>
    hasRequiredRole(roles, [link.role]),
  )

  useEffect(() => {
    window.scrollTo(0, 0)
    setIsAdminOpen(false)
  }, [screen])

  return (
    <div className="flex min-h-dvh flex-col bg-body">
      <header className="sticky top-0 z-20 bg-(--lab-navy)">
        <NavyScope>
          <div className="mx-auto w-full max-w-[1120px] sm:px-2">
            <TopNav
              label="Hauptnavigation"
              heading={
                <TopNavHeading
                  logo={<Flame className="size-7 text-(--lab-stripe)" />}
                  logoLabel="Startseite"
                  heading="OpenFireStationManager"
                  headingHref="/dashboard"
                />
              }
              startContent={
                isPhone ? undefined : (
                  <div className="ml-4 flex">
                    <Marked isOn={current === "start"}>
                      <TopNavItem
                        label="Start"
                        href="/dashboard"
                        isSelected={current === "start"}
                      />
                    </Marked>
                    <Marked isOn={current === "pool"}>
                      <TopNavItem
                        label="Pool"
                        href="/pool-clothing"
                        isSelected={current === "pool"}
                      />
                    </Marked>
                    {adminLinks.length > 0 && (
                      <Marked isOn={current === "admin"}>
                        <TopNavMenu
                          label="Verwaltung"
                          items={adminLinks.map(
                            ({ title, href, icon: LinkIcon }) => ({
                              title,
                              href,
                              icon: <LinkIcon className="size-5" />,
                            }),
                          )}
                        />
                      </Marked>
                    )}
                  </div>
                )
              }
              endContent={
                <div className="flex h-16 items-center">
                  <AccountMenu />
                </div>
              }
            />
          </div>
        </NavyScope>
      </header>

      <main className="flex-1">{children}</main>

      <div className="pb-20 md:pb-0">
        <Footer />
      </div>

      {isPhone && (
        <nav
          aria-label="Bereiche"
          className="fixed inset-x-0 bottom-0 z-20 grid auto-cols-fr grid-flow-col border-border border-t bg-surface"
        >
          <BottomDestination
            label="Start"
            icon={<House />}
            isOn={current === "start"}
            href="/dashboard"
          />
          <BottomDestination
            label="Pool"
            icon={<Shirt />}
            isOn={current === "pool"}
            href="/pool-clothing"
          />
          {adminLinks.length > 0 && (
            <BottomDestination
              label="Verwaltung"
              icon={<Wrench />}
              isOn={current === "admin"}
              onClick={() => setIsAdminOpen(true)}
            />
          )}
        </nav>
      )}

      <BottomSheet
        isOpen={isAdminOpen}
        onOpenChange={setIsAdminOpen}
        label="Verwaltung"
        height="hug"
      >
        <div className="flex flex-col gap-2 pb-4">
          <Heading level={2}>Verwaltung</Heading>
          <List hasDividers>
            {adminLinks.map(({ title, href, icon: LinkIcon }) => (
              <ListItem
                key={href}
                label={title}
                href={href}
                startContent={<LinkIcon className="size-5" />}
              />
            ))}
          </List>
        </div>
      </BottomSheet>
    </div>
  )
}

function BottomDestination({
  label,
  icon,
  isOn,
  href,
  onClick,
}: {
  label: string
  icon: ReactNode
  isOn: boolean
  href?: string
  onClick?: () => void
}) {
  const LinkComponent = useLinkComponent()
  const content = (
    <>
      <span
        className={`absolute inset-x-5 top-0 h-1 ${isOn ? "bg-accent-bg" : ""}`}
      />
      <span aria-hidden="true" className="[&>svg]:size-6">
        {icon}
      </span>
      <span className="text-sm">{label}</span>
    </>
  )
  const className = `relative flex min-h-16 cursor-pointer flex-col items-center justify-center gap-0.5 ${
    isOn ? "font-bold text-primary" : "text-secondary"
  }`
  return href ? (
    <LinkComponent
      href={href}
      className={className}
      aria-current={isOn ? "page" : undefined}
    >
      {content}
    </LinkComponent>
  ) : (
    <button type="button" className={className} onClick={onClick}>
      {content}
    </button>
  )
}
