import type { ReactNode } from "react"

import EntityNameLink from "#/components/base/EntityNameLink"

type ClothingItemLinkProps = {
  clothingItemId: number
  enabled?: boolean
  children: ReactNode
}

/**
 * Renders a standalone clothing item reference as a link to the item detail
 * page. Renders plain text when the user cannot access clothing management or
 * when linking is disabled for the current context.
 */
export default function ClothingItemLink({
  clothingItemId,
  enabled = true,
  children,
}: ClothingItemLinkProps) {
  return (
    <EntityNameLink
      href={`/clothing-management/items/${clothingItemId}`}
      allowedRoles={["KLEIDERWART"]}
      enabled={enabled}
    >
      {children}
    </EntityNameLink>
  )
}
