import {
  SegmentedControl,
  SegmentedControlItem,
} from "@astryxdesign/core/SegmentedControl"
import { Selector } from "@astryxdesign/core/Selector"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import { useIsPhone } from "#/components/base/useIsPhone"
import { type LocationKindFilter, locationKindOptions } from "./locationKind"

interface LocationKindFilterControlProps {
  /** The items before this filter, for the numbers next to each choice. */
  items: ResolvedClothingItem[]
  value: LocationKindFilter
  onChange: (value: LocationKindFilter) => void
}

export default function LocationKindFilterControl({
  items,
  value,
  onChange,
}: LocationKindFilterControlProps) {
  const isPhone = useIsPhone()
  const options = locationKindOptions(items)
  const handleChange = (next: string | null) =>
    onChange((next ?? "ALL") as LocationKindFilter)

  if (isPhone) {
    return (
      <Selector
        label="Art des Standorts"
        isLabelHidden
        size="lg"
        width="100%"
        value={value}
        options={options.map((option) => ({
          value: option.value,
          label: `${option.value === "ALL" ? "Alle Standorte" : option.label} (${option.count})`,
        }))}
        onChange={handleChange}
      />
    )
  }

  return (
    <SegmentedControl
      label="Art des Standorts"
      value={value}
      onChange={handleChange}
    >
      {options.map((option) => (
        <SegmentedControlItem
          key={option.value}
          value={option.value}
          label={`${option.label} ${option.count}`}
        />
      ))}
    </SegmentedControl>
  )
}
