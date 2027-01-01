import { Token } from "@astryxdesign/core/Token"
import { MapPin, MapPinOff } from "lucide-react"
import { formatClothingLocationLabelOrDefault } from "#/clothing/components/shared/clothingLocationLabel"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import { useMemberNameLookup } from "#/members/service/memberQueries"

/** The recorded location of a piece that isn't where one would expect it. */
export default function ItemOriginToken({
  item,
}: {
  item: ResolvedClothingItem
}) {
  const memberName = useMemberNameLookup()
  const location = item.location ?? undefined
  const label = formatClothingLocationLabelOrDefault(
    location,
    memberName(location?.memberId),
    {},
    "Kein Standort",
  )
  const OriginIcon = location ? MapPin : MapPinOff

  return (
    <span className="mt-1 flex max-w-full" title={label}>
      <Token
        label={label}
        color="orange"
        icon={<OriginIcon className="size-4" />}
      />
    </span>
  )
}
