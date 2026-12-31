import { AppShell } from "@astryxdesign/core/AppShell"
import { Avatar } from "@astryxdesign/core/Avatar"
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu"
import { IconButton } from "@astryxdesign/core/IconButton"
import { Link } from "@astryxdesign/core/Link"
import {
  SideNav,
  SideNavHeading,
  SideNavItem,
  SideNavSection,
} from "@astryxdesign/core/SideNav"
import { patchLabState, useLabState } from "@lab/frame/labStore"
import type { ScreenId } from "@lab/protocol"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  ArrowLeftRight,
  Flame,
  LayoutDashboard,
  LogOut,
  MapPin,
  Moon,
  Settings,
  Shapes,
  ShieldCheck,
  Shirt,
  Sun,
  Tags,
  Undo2,
  UserRound,
  Users,
  WashingMachine,
} from "lucide-react"
import { type ComponentType, type ReactNode, useState } from "react"
import { logoutMutation, meQuery } from "#/api/auth.queries"
import { hasRequiredRole } from "#/api/auth.utils"
import RenderIf from "#/components/base/RenderIf"
import { impressumPublicQuery } from "#/legal/impressum/service/impressumQueries"
import { privacyPolicyPublicQuery } from "#/legal/privacy-policy/service/privacyPolicyQueries"
import type { UserRole } from "#/users/model/user"
import { useLayout } from "./parts"

interface NavEntry {
  label: string
  href: string
  icon: ComponentType<{ className?: string }>
  screen?: ScreenId
  role?: UserRole
}

const NAV: { title: string; items: NavEntry[] }[] = [
  {
    title: "Betrieb",
    items: [
      {
        label: "Übersicht",
        href: "/dashboard",
        icon: LayoutDashboard,
        screen: "dashboard",
      },
      {
        label: "Pool Klamotten",
        href: "/pool-clothing",
        icon: Shirt,
        screen: "pool",
      },
      {
        label: "Klamotten tauschen",
        href: "/pool-clothing/checkout",
        icon: ArrowLeftRight,
        screen: "checkout",
      },
      {
        label: "In die Wäsche geben",
        href: "/pool-clothing/return?returnTarget=WAESCHE",
        icon: WashingMachine,
        screen: "return-wash",
      },
      {
        label: "Zurück in den Pool",
        href: "/pool-clothing/return?returnTarget=POOL",
        icon: Undo2,
        screen: "return-pool",
      },
    ],
  },
  {
    title: "Bestand",
    items: [
      {
        label: "Klamotten Management",
        href: "/clothing-management",
        icon: ShieldCheck,
        screen: "management",
        role: "KLEIDERWART",
      },
      {
        label: "Kleidungsstücke",
        href: "/clothing-management/items",
        icon: Tags,
        screen: "items",
        role: "KLEIDERWART",
      },
      {
        label: "Kleidungstypen",
        href: "/clothing-management/types",
        icon: Shapes,
        role: "KLEIDERWART",
      },
      {
        label: "Standorte",
        href: "/clothing-management/locations",
        icon: MapPin,
        role: "KLEIDERWART",
      },
    ],
  },
  {
    title: "Verwaltung",
    items: [
      {
        label: "Mitglieder",
        href: "/members",
        icon: UserRound,
        role: "KLEIDERWART",
      },
      {
        label: "Nutzer Management",
        href: "/user-management",
        icon: Users,
        role: "ADMIN",
      },
      {
        label: "Admin Einstellungen",
        href: "/admin/settings",
        icon: Settings,
        role: "ADMIN",
      },
    ],
  },
]

function LegalLinks() {
  const impressum = useQuery(impressumPublicQuery())
  const privacy = useQuery(privacyPolicyPublicQuery())
  return (
    <div className="flex flex-wrap gap-x-2 px-2 text-xs text-(--color-text-secondary)">
      <span>&copy; {new Date().getFullYear()} Simon Hauck</span>
      <RenderIf when={impressum.data?.exists ?? false}>
        <Link href="/impressum" type="supporting">
          Impressum
        </Link>
      </RenderIf>
      <RenderIf when={privacy.data?.exists ?? false}>
        <Link href="/privacy-policy" type="supporting">
          Datenschutz
        </Link>
      </RenderIf>
      <Link
        href="https://github.com/simonhauck/OpenFireStationManager"
        type="supporting"
        target="_blank"
        rel="noopener noreferrer"
      >
        GitHub
      </Link>
    </div>
  )
}

function UserMenu({ isCollapsed }: { isCollapsed: boolean }) {
  const queryClient = useQueryClient()
  const { data } = useQuery(meQuery())
  const { mutate: logout } = useMutation(logoutMutation(queryClient))
  const user = data?.user
  const isCompact = useLayout() !== "desktop" || isCollapsed
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ")
  return (
    <DropdownMenu
      placement="above"
      hasChevron={false}
      renderTrigger={(triggerProps) => (
        <button
          {...triggerProps}
          type="button"
          aria-label={`Benutzermenü für ${fullName}`}
          className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md px-1 text-left hover:bg-(--color-background-muted)"
        >
          <Avatar name={fullName} size={28} tooltip={false} />
          {!isCompact && (
            <span className="truncate text-sm font-medium">{fullName}</span>
          )}
        </button>
      )}
      items={[
        {
          type: "section",
          title: `${fullName} (${user?.username ?? ""})`,
          items: [
            {
              label: "Abmelden",
              icon: <LogOut className="size-4" />,
              variant: "destructive",
              onClick: () => logout(),
            },
          ],
        },
      ]}
    />
  )
}

function ModeToggle() {
  const { mode } = useLabState()
  const label =
    mode === "dark"
      ? "Dunkles Design aktiv. Klicken für helles Design."
      : "Helles Design aktiv. Klicken für dunkles Design."
  const Icon = mode === "dark" ? Sun : Moon
  return (
    <IconButton
      label={label}
      tooltip={label}
      variant="ghost"
      icon={<Icon className="size-4" />}
      onClick={() =>
        patchLabState({ mode: mode === "dark" ? "light" : "dark" })
      }
    />
  )
}

export function Shell({
  screen,
  children,
}: {
  screen: ScreenId
  children: ReactNode
}) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const { data } = useQuery(meQuery())
  const roles = data?.user?.roles ?? []

  return (
    <AppShell
      variant="section"
      mobileNav={{ breakpoint: "lg" }}
      sideNav={
        <SideNav
          collapsible={{
            isCollapsed,
            onCollapsedChange: setIsCollapsed,
          }}
          header={
            <SideNavHeading
              heading="OpenFireStationManager"
              headingHref="/dashboard"
              icon={<Flame className="size-5" />}
            />
          }
          footer={isCollapsed ? undefined : <LegalLinks />}
          footerIcons={
            <div className="flex min-w-0 flex-1 items-center gap-1">
              <UserMenu isCollapsed={isCollapsed} />
              {!isCollapsed && <ModeToggle />}
            </div>
          }
        >
          {NAV.map((section) => {
            const items = section.items.filter(
              (item) => !item.role || hasRequiredRole(roles, [item.role]),
            )
            if (items.length === 0) return null
            return (
              <SideNavSection key={section.title} title={section.title}>
                {items.map((item) => (
                  <SideNavItem
                    key={item.href}
                    label={item.label}
                    href={item.href}
                    icon={<item.icon className="size-4" />}
                    isSelected={item.screen === screen}
                  />
                ))}
              </SideNavSection>
            )
          })}
        </SideNav>
      }
    >
      {children}
    </AppShell>
  )
}
