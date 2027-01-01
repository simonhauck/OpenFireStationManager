import { Text } from "@astryxdesign/core/Text"
import RenderIf from "#/components/base/RenderIf"
import Sheet from "#/components/base/Sheet"
import { countLabel } from "#/lib/countLabel"
import { cn } from "#/lib/utils"
import type { SizeStock, TypeStock } from "./stock"

/** One clothing type per row: name and total left, its sizes right. */
export default function StockSheet({ types }: { types: TypeStock[] }) {
  return (
    <Sheet>
      {types.map((type) => (
        <section
          key={type.typeId}
          aria-label={type.typeName}
          className="grid gap-3 p-4 md:grid-cols-[16rem_minmax(0,1fr)] md:items-center md:gap-6"
        >
          <div className="flex min-w-0 items-baseline justify-between gap-3 md:flex-col md:items-start md:gap-0">
            <Text weight="semibold" className="hyphens-auto">
              {type.typeName}
            </Text>
            <span className="text-secondary shrink-0 text-sm tabular-nums">
              {countLabel(type.totalCount)}
            </span>
          </div>
          <SizeTiles sizes={type.sizes} />
        </section>
      ))}
    </Sheet>
  )
}

/** Size large, count below. Empty sizes are dimmed and dashed, and read "0". */
function SizeTiles({ sizes }: { sizes: SizeStock[] }) {
  return (
    <>
      <RenderIf when={sizes.length === 0}>
        <Text type="supporting">Keine Kleidungsstücke vorhanden.</Text>
      </RenderIf>
      <RenderIf when={sizes.length > 0}>
        <ul className="flex flex-wrap gap-1.5">
          {sizes.map(({ size, count }) => (
            <li
              key={size}
              title={`Größe ${size}: ${countLabel(count)}`}
              className={cn(
                "flex min-w-14 flex-col items-center rounded-md border px-2 py-1 tabular-nums",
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
      </RenderIf>
    </>
  )
}
