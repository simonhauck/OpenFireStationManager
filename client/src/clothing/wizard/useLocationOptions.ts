import { useQuery } from "@tanstack/react-query"
import { formatClothingLocationLabel } from "#/clothing/components/shared/clothingLocationLabel"
import type { LocationType } from "#/clothing/model/clothingLocations"
import { getAllClothingLocationsQuery } from "#/clothing/service/clothingLocationsQueries"
import { useMemberNameLookup } from "#/members/service/memberQueries"

export interface LocationOption {
  id: number
  label: string
}

/** The locations to choose from: those of one type, or all with their type. */
export function useLocationOptions(type?: LocationType) {
  const { data, isPending } = useQuery(getAllClothingLocationsQuery())
  const memberName = useMemberNameLookup()

  const options: LocationOption[] = (data ?? [])
    .filter((location) => type === undefined || location.type === type)
    .map((location) => ({
      id: location.id,
      label: formatClothingLocationLabel(
        location,
        memberName(location.memberId),
        { showType: type === undefined },
      ),
    }))

  return { options, isPending }
}

/** The name to show for a chosen location; a dash until it is known. */
export function labelOfOption(
  options: LocationOption[],
  id: number | null | undefined,
): string {
  return options.find((option) => option.id === id)?.label ?? "–"
}
