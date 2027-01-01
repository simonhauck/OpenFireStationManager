import { ClickableCard } from "@astryxdesign/core/ClickableCard"
import { Check, Shirt, WashingMachine } from "lucide-react"
import type { LocationOption } from "#/clothing/wizard/useLocationOptions"
import RenderIf from "#/components/base/RenderIf"

interface LocationTilesProps {
  kind: "POOL" | "WAESCHE"
  options: LocationOption[]
  selectedId: number | null | undefined
  onSelect: (id: number) => void
}

/** Big tiles for the few places clothing can be returned to. */
export default function LocationTiles({
  kind,
  options,
  selectedId,
  onSelect,
}: LocationTilesProps) {
  const KindIcon = kind === "POOL" ? Shirt : WashingMachine

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map(({ id, label }) => (
        <ClickableCard
          key={id}
          label={label}
          padding={4}
          onClick={() => onSelect(id)}
          className={
            id === selectedId ? "outline-accent-bg outline-3" : undefined
          }
        >
          <div className="flex min-h-20 items-center gap-4">
            <KindIcon className="size-9 shrink-0" aria-hidden="true" />
            <span className="font-heading min-w-0 flex-1 text-2xl leading-tight font-bold hyphens-auto">
              {label}
            </span>
            <RenderIf when={id === selectedId}>
              <Check className="size-6 shrink-0" aria-label="Ausgewählt" />
            </RenderIf>
          </div>
        </ClickableCard>
      ))}
    </div>
  )
}
