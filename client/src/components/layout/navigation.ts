import {
  Boxes,
  ClipboardList,
  History,
  type LucideIcon,
  MapPin,
  Settings,
  Tags,
  Users,
} from "lucide-react"

import { hasRequiredRole } from "#/api/auth.utils"
import type { UserRole } from "#/users/model/user.ts"

export interface NavigationLink {
  title: string
  href: string
  icon: LucideIcon
  allowedRoles: UserRole[]
}

/** Everything behind "Verwaltung", in menu order. */
const MANAGEMENT_LINKS: NavigationLink[] = [
  {
    title: "Klamotten Management",
    href: "/clothing-management",
    icon: Boxes,
    allowedRoles: ["KLEIDERWART"],
  },
  {
    title: "Kleidungsstücke",
    href: "/clothing-management/items",
    icon: ClipboardList,
    allowedRoles: ["KLEIDERWART"],
  },
  {
    title: "Kleidungstypen",
    href: "/clothing-management/types",
    icon: Tags,
    allowedRoles: ["KLEIDERWART"],
  },
  {
    title: "Standorte",
    href: "/clothing-management/locations",
    icon: MapPin,
    allowedRoles: ["KLEIDERWART"],
  },
  {
    title: "Historie",
    href: "/clothing-management/history",
    icon: History,
    allowedRoles: ["KLEIDERWART"],
  },
  {
    title: "Mitglieder",
    href: "/members",
    icon: Users,
    allowedRoles: ["KLEIDERWART"],
  },
  {
    title: "Admin Einstellungen",
    href: "/admin/settings",
    icon: Settings,
    allowedRoles: ["ADMIN"],
  },
]

export function managementLinksFor(roles: UserRole[]): NavigationLink[] {
  return MANAGEMENT_LINKS.filter((link) =>
    hasRequiredRole(roles, link.allowedRoles),
  )
}

export type Destination = "start" | "management"

const DESTINATION_PREFIXES: Record<Destination, string[]> = {
  start: ["/dashboard", "/pool-clothing"],
  management: ["/clothing-management", "/members", "/admin"],
}

/** The main destination a page belongs to; undefined for e.g. the Impressum. */
export function destinationOf(pathname: string): Destination | undefined {
  const isBelow = (prefix: string) =>
    pathname === prefix || pathname.startsWith(`${prefix}/`)
  if (DESTINATION_PREFIXES.start.some(isBelow)) return "start"
  if (DESTINATION_PREFIXES.management.some(isBelow)) return "management"
  return undefined
}
