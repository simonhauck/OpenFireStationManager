import { Text } from "@astryxdesign/core/Text"

import LocationName from "#/clothing/components/shared/LocationName"
import type { MovementLocation } from "#/clothing/model/clothingMovements"
import RenderIf from "#/components/base/RenderIf"
import MemberName from "#/members/components/shared/MemberName"
import { useMemberNameLookup } from "#/members/service/memberQueries"

type MovementLocationNameProps = {
  location?: MovementLocation
  /** Puts the owner on its own line, for narrow table columns. */
  isStacked?: boolean
}

/**
 * Renders one side of a movement with the Standort name and owner from the
 * time of the move. A deleted Standort has no id and therefore no link.
 */
export default function MovementLocationName({
  location,
  isStacked = false,
}: MovementLocationNameProps) {
  const lookupMemberName = useMemberNameLookup()

  if (location === undefined) {
    return <Text type="supporting">Kein Standort</Text>
  }

  const memberName = lookupMemberName(location.memberId)

  if (isStacked) {
    return (
      <span className="flex flex-col">
        <LocationName locationId={location.locationId} name={location.name} />
        <RenderIf when={memberName !== undefined}>
          <span className="text-sm">
            <MemberName memberId={location.memberId} name={memberName} />
          </span>
        </RenderIf>
      </span>
    )
  }

  return (
    <>
      <LocationName locationId={location.locationId} name={location.name} />
      <RenderIf when={memberName !== undefined}>
        {" ("}
        <MemberName memberId={location.memberId} name={memberName} />
        {")"}
      </RenderIf>
    </>
  )
}
