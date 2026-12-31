import { DateInput } from "@astryxdesign/core/DateInput"
import { Selector } from "@astryxdesign/core/Selector"
import { TextInput } from "@astryxdesign/core/TextInput"

import type { HistoryFilter } from "#/clothing/components/history/historyFilter"
import { MOVEMENT_REASON_LABELS } from "#/clothing/components/history/movementLabels"
import { formatClothingLocationLabel } from "#/clothing/components/shared/clothingLocationLabel"
import type { MovementReason } from "#/clothing/model/clothingMovements"
import { useClothingLocations } from "#/clothing/service/clothingLocationsQueries"
import { useDebouncedText } from "#/components/base/useDebouncedText"
import { useMemberNameLookup } from "#/members/service/memberQueries"

interface HistoryFilterBarProps {
  filter: HistoryFilter
  /** Receives only the changed values; `undefined` removes a filter. */
  onChange: (changes: HistoryFilter) => void
}

const REASON_OPTIONS = Object.entries(MOVEMENT_REASON_LABELS).map(
  ([value, label]) => ({ value, label }),
)

export default function HistoryFilterBar({
  filter,
  onChange,
}: HistoryFilterBarProps) {
  const { data: locations } = useClothingLocations()
  const lookupMemberName = useMemberNameLookup()
  const [searchText, setSearchText] = useDebouncedText(filter.q ?? "", (text) =>
    onChange({ q: text.trim() || undefined }),
  )

  return (
    <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <TextInput
        label="Kleidungsstück"
        placeholder="Typ, Größe, Barcode..."
        value={searchText}
        onChange={setSearchText}
        hasClear
        width="100%"
      />
      <Selector
        label="Vorgang"
        options={REASON_OPTIONS}
        value={filter.reason ?? null}
        onChange={(value) =>
          onChange({ reason: (value as MovementReason | null) ?? undefined })
        }
        placeholder="Alle"
        hasClear
        width="100%"
      />
      <Selector
        label="Standort"
        options={(locations ?? []).map((location) => ({
          value: String(location.id),
          label: formatClothingLocationLabel(
            location,
            lookupMemberName(location.memberId),
          ),
        }))}
        value={
          filter.locationId === undefined ? null : String(filter.locationId)
        }
        onChange={(value) =>
          onChange({ locationId: value === null ? undefined : Number(value) })
        }
        placeholder="Alle"
        hasClear
        hasSearch
        searchPlaceholder="Standort suchen..."
        emptySearchText="Kein Standort gefunden."
        width="100%"
      />
      <DateInput
        label="Zeitraum von"
        value={filter.from}
        max={filter.to}
        onChange={(from) => onChange({ from })}
        placeholder="TT.MM.JJJJ"
        format="date"
        weekStartsOn="mon"
        hasClear
        width="100%"
      />
      <DateInput
        label="Zeitraum bis"
        value={filter.to}
        min={filter.from}
        onChange={(to) => onChange({ to })}
        placeholder="TT.MM.JJJJ"
        format="date"
        weekStartsOn="mon"
        hasClear
        width="100%"
      />
    </div>
  )
}
