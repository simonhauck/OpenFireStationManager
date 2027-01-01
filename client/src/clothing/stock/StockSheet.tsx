import { Text } from "@astryxdesign/core/Text"
import { Panel } from "#/components/base/Sheet"
import { countLabel } from "#/lib/countLabel"
import { cn } from "#/lib/utils"
import type { SizeGroupStock, SizeStock, TypeStock } from "./stock"

/** One surface per clothing type, two next to each other on wide screens. */
export default function StockSheet({ types }: { types: TypeStock[] }) {
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {types.map((type) => (
        <Panel key={type.typeId} className="sm:p-4">
          <section aria-label={type.typeName} className="flex flex-col gap-4">
            <div className="flex items-baseline justify-between gap-3">
              <Text weight="semibold" size="lg" className="hyphens-auto">
                {type.typeName}
              </Text>
              <span className="text-secondary shrink-0 tabular-nums">
                {countLabel(type.totalCount)}
              </span>
            </div>
            <TypeSizes groups={type.groups} />
          </section>
        </Panel>
      ))}
    </div>
  )
}

/** One row per size group, or a single one when grouping would say nothing. */
function TypeSizes({ groups }: { groups: SizeGroupStock[] }) {
  if (groups.length === 0) {
    return <Text type="supporting">Keine Kleidungsstücke vorhanden.</Text>
  }

  const isGroupingUseful =
    groups.length > 1 && groups.some(({ sizes }) => sizes.length > 1)
  if (!isGroupingUseful) {
    return <SizeTiles sizes={groups.flatMap(({ sizes }) => sizes)} />
  }

  return (
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-2">
      {groups.map(({ name, sizes }) => (
        <div key={name} className="col-span-2 grid grid-cols-subgrid">
          <dt className="text-secondary flex h-13 items-center text-xs font-semibold sm:text-sm">
            {name}
          </dt>
          <dd>
            <SizeTiles sizes={sizes} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Size large, count below. Empty sizes are dimmed and dashed, and read "0". */
function SizeTiles({ sizes }: { sizes: SizeStock[] }) {
  return (
    <ul className="flex flex-wrap gap-1">
      {sizes.map(({ size, count }) => (
        <li
          key={size}
          title={`Größe ${size}: ${countLabel(count)}`}
          className={cn(
            "flex min-w-14 flex-col items-center rounded-md border px-1.5 py-1 tabular-nums sm:min-w-17",
            count === 0
              ? "border-border text-secondary border-dashed"
              : "bg-muted text-primary border-transparent",
          )}
        >
          <span className="font-heading text-xl leading-tight font-bold whitespace-nowrap">
            {size}
          </span>
          <span
            className={cn(
              "text-sm leading-tight",
              count > 0 && "font-semibold",
            )}
          >
            <span className="sr-only">Anzahl </span>
            {count}
          </span>
        </li>
      ))}
    </ul>
  )
}
