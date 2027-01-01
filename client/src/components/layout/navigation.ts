import {
  Boxes,
  ClipboardList,
  History,
  LayoutGrid,
  type LucideIcon,
  MapPin,
  Settings,
  Shirt,
  Tags,
  Users,
} from "lucide-react"

import { hasRequiredRole } from "#/api/auth.utils"
import type { UserRole } from "#/users/model/user.ts"

export interface NavigationLink {
  title: string
  href: string
  icon: LucideIcon
}

export type Destination = "pool" | "clothing" | "members"

interface DestinationBase {
  id: Destination
  title: string
  icon: LucideIcon
  /** Open to every signed-in user when missing. */
  allowedRoles?: UserRole[]
  /** The addresses that belong to the destination, including their subpages. */
  prefixes: string[]
}

/** Leads to one page, or opens a menu of several. */
export type NavigationDestination = DestinationBase &
  (
    | { href: string; links?: undefined }
    | { href?: undefined; links: NavigationLink[] }
  )

/** The main navigation, in display order. */
const DESTINATIONS: NavigationDestination[] = [
  {
    id: "pool",
    title: "Pool",
    icon: Shirt,
    prefixes: ["/dashboard", "/pool-clothing"],
    href: "/dashboard",
  },
  {
    id: "clothing",
    title: "Kleidung",
    icon: Boxes,
    allowedRoles: ["KLEIDERWART"],
    prefixes: ["/clothing-management"],
    links: [
      { title: "Übersicht", href: "/clothing-management", icon: LayoutGrid },
      {
        title: "Kleidungsstücke",
        href: "/clothing-management/items",
        icon: ClipboardList,
      },
      {
        title: "Kleidungstypen",
        href: "/clothing-management/types",
        icon: Tags,
      },
      {
        title: "Standorte",
        href: "/clothing-management/locations",
        icon: MapPin,
      },
      {
        title: "Historie",
        href: "/clothing-management/history",
        icon: History,
      },
    ],
  },
  {
    id: "members",
    title: "Mitglieder",
    icon: Users,
    allowedRoles: ["KLEIDERWART"],
    prefixes: ["/members"],
    href: "/members",
  },
]

const ADMIN_SETTINGS: NavigationLink = {
  title: "Admin Einstellungen",
  href: "/admin/settings",
  icon: Settings,
}

export function destinationsFor(roles: UserRole[]): NavigationDestination[] {
  return DESTINATIONS.filter(
    ({ allowedRoles }) =>
      allowedRoles === undefined || hasRequiredRole(roles, allowedRoles),
  )
}

/** Pages reached from the account menu, because they are rarely needed. */
export function accountLinksFor(roles: UserRole[]): NavigationLink[] {
  return hasRequiredRole(roles, ["ADMIN"]) ? [ADMIN_SETTINGS] : []
}

/** The main destination a page belongs to; undefined for e.g. the Impressum. */
export function destinationOf(pathname: string): Destination | undefined {
  return DESTINATIONS.find(({ prefixes }) =>
    prefixes.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    ),
  )?.id
}
