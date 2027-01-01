import { BottomSheet } from "@astryxdesign/core/BottomSheet"
import { Button } from "@astryxdesign/core/Button"
import { IconButton } from "@astryxdesign/core/IconButton"
import { RadioList, RadioListItem } from "@astryxdesign/core/RadioList"
import { StatusDot } from "@astryxdesign/core/StatusDot"
import { Token } from "@astryxdesign/core/Token"
import { Typeahead } from "@astryxdesign/core/Typeahead"
import {
  type LocationOption,
  useLocationLabel,
  useSuccessRedirect,
} from "@lab/shared/flows"
import { countLabel, itemBarcode } from "@lab/shared/labels"
import {
  type ItemSearchResult,
  useItemSearchSource,
  useScanner,
} from "@lab/shared/useScanner"
import { Check, MapPin, MapPinOff } from "lucide-react"
import { type ReactNode, useCallback, useRef, useState } from "react"
import BarcodeImagesGallery from "#/clothing/components/shared/BarcodeImagesGallery"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import { hyphenate } from "./matrix"
import { Panel, useLayout } from "./parts"

/**
 * One screen instead of a wizard: input, lists, receipt. Three columns on a
 * desktop, two on a tablet, stacked with a sticky bar on a phone.
 */
export function Workbench({
  input,
  lists,
  receipt,
  bar,
}: {
  input: ReactNode
  lists: ReactNode
  receipt: ReactNode
  /** Phone only: the sticky bottom bar. */
  bar: ReactNode
}) {
  const layout = useLayout()
  if (layout === "phone") {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        {/* The bar sits below the scroll area, so it never covers content. */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="flex flex-col gap-3 p-3">
            {input}
            {lists}
            {receipt}
          </div>
        </div>
        {bar}
      </div>
    )
  }
  if (layout === "tablet") {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)_17rem] items-start gap-3 p-4">
        <div className="flex min-w-0 flex-col gap-3">
          {input}
          {lists}
        </div>
        <div className="sticky top-4">{receipt}</div>
      </div>
    )
  }
  return (
    <div className="grid grid-cols-[17rem_minmax(0,1fr)_19rem] items-start gap-3 p-4">
      <div className="sticky top-4 flex flex-col gap-3">{input}</div>
      <div className="flex min-w-0 flex-col gap-3">{lists}</div>
      <div className="sticky top-4">{receipt}</div>
    </div>
  )
}

/** Scanner status with the last scan, manual search and barcode help. */
export function ScanInput({
  onItem,
  children,
}: {
  onItem: (item: ResolvedClothingItem) => void
  /** More ways to add pieces. */
  children?: ReactNode
}) {
  const { isScanning, lastItem } = useScanner(onItem)
  const searchSource = useItemSearchSource()
  const [query, setQuery] = useState("")
  const barcode = lastItem && itemBarcode(lastItem)
  return (
    <Panel title="Erfassen">
      <div className="flex flex-col gap-3 p-3">
        <div className="flex items-center gap-2 text-sm">
          <StatusDot
            variant={isScanning ? "warning" : "success"}
            isPulsing={isScanning}
            label={isScanning ? "Scanner arbeitet" : "Scanner bereit"}
          />
          <span>
            {isScanning
              ? "Barcode wird verarbeitet…"
              : "Scanner bereit – einfach scannen"}
          </span>
        </div>
        <div
          aria-live="polite"
          className="flex min-h-16 items-center gap-3 rounded-sm bg-(--color-background-muted) px-3 py-2"
        >
          {lastItem ? (
            <>
              <span className="text-2xl font-semibold tabular-nums">
                {lastItem.clothingItem.size === "Einheitsgröße"
                  ? "Einh."
                  : lastItem.clothingItem.size}
              </span>
              <span className="min-w-0">
                <span lang="de" className="block text-sm leading-tight">
                  {hyphenate(lastItem.clothingType.name)}
                </span>
                <span className="block font-mono text-xs text-(--color-text-secondary)">
                  {barcode}
                </span>
              </span>
            </>
          ) : (
            <span className="text-sm text-(--color-text-secondary)">
              Noch nichts gescannt
            </span>
          )}
        </div>
        <Typeahead<ItemSearchResult>
          label="Manuell suchen"
          placeholder="Kleidungsstück suchen..."
          searchSource={searchSource}
          value={null}
          onChange={(result) => {
            if (result) onItem(result.auxiliaryData)
          }}
          onChangeQuery={setQuery}
          minQueryLength={2}
          hasClear={false}
          width="100%"
          emptySearchText={
            query.length < 2
              ? "Mindestens 2 Zeichen eingeben..."
              : "Keine Ergebnisse."
          }
        />
        {children}
        <BarcodeImagesGallery />
      </div>
    </Panel>
  )
}

/** Marks pieces that do not come from a pool. */
export function OriginToken({ item }: { item: ResolvedClothingItem }) {
  const locationLabel = useLocationLabel()
  const location = item.location
  if (location?.type === "POOL") return null
  const Icon = location ? MapPin : MapPinOff
  return (
    <span className="flex max-w-full min-w-0">
      <Token
        label={locationLabel(location)}
        color="orange"
        size="sm"
        icon={<Icon className="size-3" />}
      />
    </span>
  )
}

export function ItemLine({
  item,
  meta,
  actions,
}: {
  item: ResolvedClothingItem
  meta?: ReactNode
  actions?: ReactNode
}) {
  return (
    <li className="flex min-h-12 items-center gap-2 py-1 pr-2 pl-3">
      <div className="min-w-0 flex-1">
        <span lang="de" className="block text-base leading-tight">
          {hyphenate(item.clothingType.name)}
        </span>
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-mono text-xs text-(--color-text-secondary)">
            {itemBarcode(item) ?? "-"}
          </span>
          {meta}
        </span>
      </div>
      <span className="max-w-24 shrink-0 text-right text-sm font-semibold wrap-break-word tabular-nums">
        {item.clothingItem.size === "Einheitsgröße"
          ? "Einh."
          : item.clothingItem.size}
      </span>
      {actions && <span className="flex shrink-0">{actions}</span>}
    </li>
  )
}

export function RowAction({
  label,
  icon,
  onClick,
}: {
  label: string
  icon: ReactNode
  onClick: () => void
}) {
  return (
    <IconButton
      label={label}
      tooltip={label}
      variant="ghost"
      icon={icon}
      onClick={onClick}
    />
  )
}

export function ListNote({ children }: { children: ReactNode }) {
  return (
    <p className="px-3 py-3 text-sm text-(--color-text-secondary)">
      {children}
    </p>
  )
}

export function ReceiptLine({
  label,
  value,
}: {
  label: string
  value: ReactNode
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="shrink-0 text-sm text-(--color-text-secondary)">
        {label}
      </dt>
      <dd className="min-w-0 text-right text-sm font-medium tabular-nums">
        {value}
      </dd>
    </div>
  )
}

export function TargetPicker({
  label,
  emptyText,
  targets,
  selectedId,
  onSelect,
}: {
  label: string
  emptyText: string
  targets: LocationOption[]
  selectedId: number | undefined
  onSelect: (id: number) => void
}) {
  if (targets.length === 0) {
    return <p className="text-sm text-(--color-text-secondary)">{emptyText}</p>
  }
  return (
    <RadioList
      label={label}
      value={selectedId === undefined ? "" : String(selectedId)}
      onChange={(value) => onSelect(Number(value))}
    >
      {targets.map((target) => (
        <RadioListItem
          key={target.value}
          value={target.value}
          label={target.label}
        />
      ))}
    </RadioList>
  )
}

/** "Es fehlt noch …" plus the only primary button of the screen. */
export function SubmitBlock({
  missing,
  isPending,
  onSubmit,
}: {
  missing: string | undefined
  isPending: boolean
  onSubmit: () => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <p aria-live="polite" className="text-sm text-(--color-text-secondary)">
        {missing ?? "Alles da. Prüfe die Listen und schließe ab."}
      </p>
      <Button
        label={isPending ? "Wird gesendet…" : "Vorgang abschließen"}
        variant="primary"
        size="lg"
        width="100%"
        isDisabled={missing !== undefined || isPending}
        onClick={onSubmit}
      />
    </div>
  )
}

export function PhoneBar({
  counts,
  missing,
  isPending,
  onSubmit,
  children,
}: {
  counts: string
  missing: string | undefined
  isPending: boolean
  onSubmit: () => void
  /** The receipt shown in the sheet. */
  children: ReactNode
}) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <div className="flex shrink-0 items-center gap-2 border-t border-border bg-(--color-background-surface) p-3">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`Beleg anzeigen: ${counts}`}
        className="min-h-11 min-w-0 flex-1 cursor-pointer text-left"
      >
        <span className="block text-sm font-semibold tabular-nums">
          {counts}
        </span>
        <span className="block text-xs leading-tight text-(--color-text-secondary) underline underline-offset-2">
          {missing ?? "Beleg anzeigen"}
        </span>
      </button>
      <Button
        label={isPending ? "Wird gesendet…" : "Vorgang abschließen"}
        variant="primary"
        size="lg"
        isDisabled={missing !== undefined || isPending}
        onClick={onSubmit}
      />
      {isOpen && (
        <BottomSheet isOpen onOpenChange={setIsOpen} label="Beleg" height="hug">
          <div className="flex flex-col gap-3 p-4">{children}</div>
        </BottomSheet>
      )}
    </div>
  )
}

/** Confirmation in the place of the receipt. */
export function Done({
  message,
  summary,
  onLeave,
  onRestart,
}: {
  message: string
  summary: ReactNode
  onLeave: () => void
  onRestart: () => void
}) {
  const leave = useRef(onLeave)
  leave.current = onLeave
  const secondsLeft = useSuccessRedirect(useCallback(() => leave.current(), []))
  return (
    <Panel>
      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-center gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-(--color-success-muted)">
            <Check className="size-5" />
          </span>
          <h2 className="text-base font-semibold">Vorgang abgeschlossen</h2>
        </div>
        <p className="text-sm">{message}</p>
        <dl className="flex flex-col gap-1.5 border-y border-border py-3">
          {summary}
        </dl>
        <Button
          label="Neuen Vorgang starten"
          variant="primary"
          size="lg"
          width="100%"
          onClick={onRestart}
        />
        <Button
          label="Zur Übersicht"
          size="lg"
          width="100%"
          onClick={onLeave}
        />
        <p className="text-xs text-(--color-text-secondary) tabular-nums">
          Weiterleitung zur Übersicht in{" "}
          {countLabel(secondsLeft, "Sekunde", "Sekunden")}…
        </p>
      </div>
    </Panel>
  )
}
