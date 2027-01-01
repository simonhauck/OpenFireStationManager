import { Selector } from "@astryxdesign/core/Selector"
import type { LocationOption } from "#/clothing/wizard/useLocationOptions"

interface LocationSelectorProps {
  /** What is chosen, e.g. "Spind"; also used in the placeholders. */
  label: string
  options: LocationOption[]
  selectedId: number | null | undefined
  onSelect: (id: number) => void
}

/** Searchable choice for locations that are too many for tiles. */
export default function LocationSelector({
  label,
  options,
  selectedId,
  onSelect,
}: LocationSelectorProps) {
  return (
    <Selector
      label={label}
      isLabelHidden
      options={options.map((option) => ({
        value: String(option.id),
        label: option.label,
      }))}
      value={selectedId == null ? undefined : String(selectedId)}
      onChange={(value: string) => onSelect(Number(value))}
      hasSearch
      size="lg"
      width="100%"
      placeholder={`${label} auswählen...`}
      searchPlaceholder={`${label} suchen...`}
      emptySearchText={`Kein ${label} gefunden.`}
    />
  )
}
