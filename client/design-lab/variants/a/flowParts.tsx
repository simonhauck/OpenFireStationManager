import { Button } from "@astryxdesign/core/Button"
import { ClickableCard } from "@astryxdesign/core/ClickableCard"
import { Heading } from "@astryxdesign/core/Heading"
import { ProgressBar } from "@astryxdesign/core/ProgressBar"
import { Text } from "@astryxdesign/core/Text"
import { Typeahead } from "@astryxdesign/core/Typeahead"
import { useSuccessRedirect } from "@lab/shared/flows"
import { countLabel, itemBarcode } from "@lab/shared/labels"
import {
  type ItemSearchResult,
  useItemSearchSource,
  useScanner,
} from "@lab/shared/useScanner"
import { Check, ScanBarcode, Search, Shirt, WashingMachine } from "lucide-react"
import { type ReactNode, useState } from "react"
import BarcodeImagesGallery from "#/clothing/components/shared/BarcodeImagesGallery"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import { NavyScope } from "./Shell"

/** Focus mode: no navigation, one question, a fixed action bar. */
export function FocusFrame({
  title,
  question,
  step,
  steps,
  onCancel,
  onBack,
  primary,
  children,
}: {
  title: string
  question: string
  step: number
  steps: number
  onCancel: () => void
  onBack: () => void
  primary: ReactNode
  children: ReactNode
}) {
  return (
    <div className="flex h-dvh flex-col bg-body">
      <header className="bg-(--lab-navy) text-(--lab-on-navy)">
        <NavyScope>
          <div className="mx-auto flex w-full max-w-[960px] flex-col gap-2 px-4 pt-2 pb-3 sm:px-6">
            <div className="flex min-h-12 items-center justify-between gap-3">
              <span className="min-w-0 font-bold font-heading text-(--lab-on-navy) text-xl leading-tight">
                {title}
              </span>
              <div className="shrink-0">
                <Button label="Abbrechen" variant="ghost" onClick={onCancel} />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="shrink-0 text-(--lab-on-navy-soft) text-sm tabular-nums">
                Schritt {step} von {steps}
              </span>
              <div className="flex-1">
                <ProgressBar
                  label={`Schritt ${step} von ${steps}`}
                  isLabelHidden
                  value={step}
                  max={steps}
                />
              </div>
            </div>
          </div>
        </NavyScope>
      </header>

      <main key={step} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[960px] flex-col gap-5 px-4 py-5 sm:px-6 sm:py-8">
          <Heading level={1}>{question}</Heading>
          {children}
        </div>
      </main>

      <footer className="border-border border-t bg-surface">
        <div className="mx-auto flex w-full max-w-[960px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Button label="Zurück" size="lg" onClick={onBack} />
          <div className="flex min-w-0 flex-1 justify-end sm:flex-none [&>*]:w-full sm:[&>*]:min-w-64">
            {primary}
          </div>
        </div>
      </footer>
    </div>
  )
}

/** Lets "Einheitsgröße" break at its syllable instead of pushing the row apart. */
function breakable(size: string) {
  return size.replace("Einheitsgröße", "Einheits\u00adgröße")
}

export function SizeMark({ size }: { size: string }) {
  return (
    <span
      title={`Größe ${size}`}
      className={`flex h-12 w-16 shrink-0 items-center justify-center rounded-md bg-muted px-1 text-center font-bold font-heading text-primary tabular-nums leading-none ${
        size.length > 5 ? "text-base" : "text-2xl"
      }`}
    >
      <span>{breakable(size)}</span>
    </span>
  )
}

export function ItemLine({
  item,
  note,
  actions,
}: {
  item: ResolvedClothingItem
  note?: ReactNode
  actions?: ReactNode
}) {
  return (
    <li className="flex items-center gap-3 px-3 py-2.5">
      <SizeMark size={item.clothingItem.size} />
      <div className="flex min-w-0 flex-1 flex-col items-start">
        <span lang="de" className="hyphens-auto font-semibold leading-snug">
          {item.clothingType.name}
        </span>
        <span className="text-secondary text-sm tabular-nums">
          {itemBarcode(item) ?? "Ohne Barcode"}
        </span>
        {note}
      </div>
      {actions && <div className="flex shrink-0">{actions}</div>}
    </li>
  )
}

/**
 * Scanner feedback: the last scanned piece, big enough to check at arm's
 * length, plus the fallbacks (manual search, barcode help).
 */
export function ScanZone({
  onItem,
  destinationOf,
  extra,
}: {
  onItem: (item: ResolvedClothingItem) => void
  /** Where the piece is listed now, undefined once it was removed. */
  destinationOf: (item: ResolvedClothingItem) => string | undefined
  extra?: ReactNode
}) {
  const { isScanning, lastItem } = useScanner(onItem)
  const searchSource = useItemSearchSource()
  const [isManual, setIsManual] = useState(false)
  const [query, setQuery] = useState("")
  const destination = lastItem && destinationOf(lastItem)

  return (
    <div className="flex flex-col gap-3">
      <div
        aria-live="polite"
        className={`flex min-h-28 items-center sm:min-h-36 gap-4 rounded-lg border-2 bg-surface p-4 sm:gap-6 sm:p-6 ${
          destination
            ? "border-accent-bg"
            : "border-border-strong border-dashed"
        }`}
      >
        {lastItem && destination ? (
          <>
            <span className="flex min-h-20 min-w-20 sm:min-h-24 sm:min-w-24 shrink-0 items-center justify-center whitespace-nowrap rounded-md bg-accent-bg px-3 font-bold font-heading text-4xl text-on-accent tabular-nums">
              {lastItem.clothingItem.size}
            </span>
            <div className="flex min-w-0 flex-col">
              <span
                lang="de"
                className="hyphens-auto font-bold font-heading text-2xl leading-tight"
              >
                {lastItem.clothingType.name}
              </span>
              <span className="text-secondary tabular-nums">
                {itemBarcode(lastItem)}
              </span>
              <span className="mt-1 flex items-center gap-1.5 font-semibold">
                <Check className="size-5 shrink-0" aria-hidden="true" />
                {destination}
              </span>
            </div>
          </>
        ) : (
          <>
            <ScanBarcode
              className="size-14 shrink-0 text-secondary"
              aria-hidden="true"
            />
            <div className="flex flex-col">
              <span className="font-bold font-heading text-2xl leading-tight">
                {isScanning
                  ? "Barcode wird verarbeitet…"
                  : "Scanner bereit – einfach scannen"}
              </span>
              <span className="hidden text-secondary sm:inline">
                Der zuletzt gescannte Artikel erscheint hier.
              </span>
            </div>
          </>
        )}
      </div>

      {isManual && (
        <Typeahead<ItemSearchResult>
          label="Kleidungsstück"
          isLabelHidden
          hasAutoFocus
          placeholder="Kleidungsstück suchen..."
          searchSource={searchSource}
          value={null}
          renderItem={(result) => (
            <span lang="de" className="hyphens-auto whitespace-normal py-1">
              {result.label}
            </span>
          )}
          onChange={(result) => {
            if (result) onItem(result.auxiliaryData)
          }}
          onChangeQuery={setQuery}
          minQueryLength={2}
          size="lg"
          width="100%"
          hasClear={false}
          startIcon={Search}
          emptySearchText={
            query.length < 2
              ? "Mindestens 2 Zeichen eingeben..."
              : "Keine Ergebnisse."
          }
        />
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {extra}
        <Button
          size="lg"
          label={
            isManual
              ? "Stattdessen Scanner verwenden"
              : "Stattdessen manuell suchen"
          }
          onClick={() => setIsManual(!isManual)}
        />
        <BarcodeImagesGallery />
      </div>
    </div>
  )
}

export interface TargetOption {
  value: string
  label: string
  location: { id: number }
}

export function TargetTiles({
  targets,
  selectedId,
  kind,
  onSelect,
}: {
  targets: TargetOption[]
  selectedId: number | null | undefined
  kind: "POOL" | "WAESCHE"
  onSelect: (id: number) => void
}) {
  const TargetIcon = kind === "POOL" ? Shirt : WashingMachine
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {targets.map((target) => {
        const isSelected = target.location.id === selectedId
        return (
          <ClickableCard
            key={target.value}
            label={target.label}
            padding={4}
            onClick={() => onSelect(target.location.id)}
            className={isSelected ? "outline-3 outline-accent-bg" : undefined}
          >
            <div className="flex min-h-20 items-center gap-4">
              <TargetIcon className="size-9 shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1 font-bold font-heading text-2xl leading-tight">
                {target.label}
              </span>
              {isSelected && (
                <Check className="size-6 shrink-0" aria-label="Ausgewählt" />
              )}
            </div>
          </ClickableCard>
        )
      })}
    </div>
  )
}

export function ReviewBlock({
  title,
  target,
  items,
  emptyText,
}: {
  title: string
  target: string
  items: ResolvedClothingItem[]
  emptyText: string
}) {
  return (
    <section className="overflow-hidden rounded-lg border border-border bg-surface">
      <div className="border-border border-b-2 p-4">
        <Heading level={2}>{title}</Heading>
        <Text weight="semibold">{items.length === 0 ? emptyText : target}</Text>
      </div>
      {items.length > 0 && (
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <ItemLine key={item.clothingItem.id} item={item} />
          ))}
        </ul>
      )}
    </section>
  )
}

export function targetSentence(count: number, label: string) {
  return `${countLabel(count)} in ${label}`
}

export function Success({
  message,
  counts,
  onLeave,
  onReset,
}: {
  message: string
  counts: { label: string; count: number }[]
  onLeave: () => void
  onReset: () => void
}) {
  const secondsLeft = useSuccessRedirect(onLeave)
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-body p-6 text-center">
      <span className="flex size-28 items-center justify-center rounded-full bg-(--lab-navy) text-(--lab-stripe)">
        <Check className="size-16" strokeWidth={3} aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-2">
        <Heading level={1}>Vorgang abgeschlossen</Heading>
        <Text color="secondary">{message}</Text>
      </div>
      <dl className="flex gap-10">
        {counts.map(({ label, count }) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-secondary">{label}</dt>
            <dd className="font-bold font-heading text-5xl tabular-nums">
              {count}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex w-full max-w-sm flex-col gap-3">
        <Button
          label="Zur Übersicht"
          variant="primary"
          size="lg"
          onClick={onLeave}
        />
        <Button label="Neuen Vorgang starten" size="lg" onClick={onReset} />
      </div>
      <Text type="supporting">
        Weiterleitung zur Übersicht in {secondsLeft} Sekunde
        {secondsLeft !== 1 ? "n" : ""}…
      </Text>
    </main>
  )
}
