import type { FileRoutesByTo } from "#/routeTree.gen"

/** Pages that have subpages, named as in the navigation. */
const PARENT_LABELS = {
  "/clothing-management": "Klamotten Management",
  "/clothing-management/items": "Kleidungsstücke",
  "/clothing-management/types": "Kleidungstypen",
  "/clothing-management/locations": "Standorte",
  "/members": "Mitglieder",
} satisfies Partial<Record<keyof FileRoutesByTo, string>>

export interface ParentPage {
  label: string
  href: string
}

/**
 * The closest list or overview above a page. Detail pages are skipped, because
 * their path segment is an ID that says nothing to a reader.
 */
export function parentPage(pathname: string): ParentPage | undefined {
  const segments = pathname.replace(/\/+$/, "").split("/")

  for (let length = segments.length - 1; length > 1; length--) {
    const href = segments.slice(0, length).join("/")
    if (isParent(href)) return { label: PARENT_LABELS[href], href }
  }
  return undefined
}

function isParent(href: string): href is keyof typeof PARENT_LABELS {
  return Object.hasOwn(PARENT_LABELS, href)
}
