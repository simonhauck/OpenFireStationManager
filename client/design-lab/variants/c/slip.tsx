import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { IconButton } from "@astryxdesign/core/IconButton"
import { StatusDot } from "@astryxdesign/core/StatusDot"
import { Text } from "@astryxdesign/core/Text"
import { Token } from "@astryxdesign/core/Token"
import { Typeahead } from "@astryxdesign/core/Typeahead"
import { useLocationLabel, useSuccessRedirect } from "@lab/shared/flows"
import { countLabel, itemBarcode } from "@lab/shared/labels"
import {
  type ItemSearchResult,
  useItemSearchSource,
  useScanner,
} from "@lab/shared/useScanner"
import { Page, PageTitle } from "@lab/variants/c/parts"
import { ArrowRight, Check, MapPin, MapPinOff, Trash2 } from "lucide-react"
import { type ReactNode, useEffect, useRef, useState } from "react"
import BarcodeImagesGallery from "#/clothing/components/shared/BarcodeImagesGallery"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"

export function FlowPage({
  title,
  onCancel,
  children,
}: {
  title: string
  onCancel?: () => void
  children: ReactNode
}) {
  return (
    <Page>
      <PageTitle
        title={title}
        isCompact
        end={
          onCancel && (
            <Button
              label="Abbrechen"
              variant="ghost"
              className="-mr-3 shrink-0"
              onClick={onCancel}
            />
          )
        }
      />
      <div className="mt-8">{children}</div>
    </Page>
  )
}

export interface SlipStep {
  title: string
  /** What the finished step says in one line. */
  result: ReactNode
  content: ReactNode
}

/** The Laufzettel: all steps in one column, one of them open. */
export function Steps({
  steps,
  active,
  onEdit,
}: {
  steps: SlipStep[]
  /** 1-based */
  active: number
  onEdit: (step: number) => void
}) {
  const openRef = useRef<HTMLLIElement>(null)
  const previous = useRef(active)
  useEffect(() => {
    if (previous.current !== active) {
      openRef.current?.scrollIntoView({ block: "nearest" })
      previous.current = active
    }
  }, [active])

  return (
    <ol className="border-t border-border">
      {steps.map((step, index) => {
        const number = index + 1
        const isDone = number < active
        const isOpen = number === active
        return (
          <li
            key={step.title}
            ref={isOpen ? openRef : undefined}
            aria-current={isOpen ? "step" : undefined}
            className="border-b border-border"
          >
            <div className="flex min-h-16 items-center gap-3 py-3">
              <span
                className={`flex w-7 shrink-0 text-lg tabular-nums ${
                  isOpen
                    ? "font-semibold text-(--color-text-accent)"
                    : "text-(--color-text-secondary)"
                }`}
                aria-hidden="true"
              >
                {isDone ? <Check className="size-5" /> : number}
              </span>
              {isDone ? (
                <>
                  <div className="grid min-w-0 flex-1 items-baseline gap-x-4 sm:grid-cols-[12rem_minmax(0,1fr)]">
                    <Text type="supporting">{step.title}</Text>
                    <Text weight="medium" textWrap="pretty">
                      {step.result}
                    </Text>
                  </div>
                  <Button
                    label="Ändern"
                    variant="ghost"
                    onClick={() => onEdit(number)}
                  />
                </>
              ) : (
                <Heading
                  level={2}
                  color={isOpen ? "primary" : "secondary"}
                  className={
                    isOpen
                      ? "text-[1.375rem]"
                      : "text-base font-normal md:text-lg"
                  }
                >
                  {step.title}
                </Heading>
              )}
            </div>
            {isOpen && <div className="pb-8 sm:pl-10">{step.content}</div>}
          </li>
        )
      })}
    </ol>
  )
}

/** Buttons at the end of the open step; stick to the bottom on phones. */
export function StepActions({
  primary,
  back,
}: {
  primary?: ReactNode
  back?: () => void
}) {
  if (!primary) {
    return (
      <div className="-ml-3 mt-4">
        {back && <Button label="Zurück" variant="ghost" onClick={back} />}
      </div>
    )
  }
  return (
    <div className="sticky bottom-0 z-10 -mx-5 mt-8 flex items-center justify-between gap-3 border-t border-border bg-(--color-background-body) px-5 py-3 sm:static sm:mx-0 sm:flex-row-reverse sm:justify-end sm:border-0 sm:bg-transparent sm:p-0">
      {back ? (
        <Button label="Zurück" variant="ghost" size="lg" onClick={back} />
      ) : (
        <span />
      )}
      {primary}
    </div>
  )
}

export function itemName(item: ResolvedClothingItem) {
  return `${item.clothingType.name} – ${item.clothingItem.size}`
}

/** The size stands on its own, so it can be checked at a glance. */
export function ItemSize({ item }: { item: ResolvedClothingItem }) {
  const { size } = item.clothingItem
  return (
    <Text weight="medium" size="lg" hasTabularNumbers>
      {size === "Einheitsgröße" ? "Einh." : size}
    </Text>
  )
}

/** One piece as a line of the form. */
export function ItemLine({
  item,
  extra,
  actions,
}: {
  item: ResolvedClothingItem
  extra?: ReactNode
  actions?: ReactNode
}) {
  return (
    <li className="flex min-h-14 items-center gap-2 border-b border-border py-2">
      <div className="min-w-0 flex-1">
        <Text as="p" display="block" textWrap="pretty">
          {item.clothingType.name}
        </Text>
        <Text as="p" display="block" type="supporting" hasTabularNumbers>
          {itemBarcode(item)}
        </Text>
        {extra}
      </div>
      <ItemSize item={item} />
      {actions && <div className="flex shrink-0">{actions}</div>}
    </li>
  )
}

export function RemoveButton({
  item,
  onClick,
}: {
  item: ResolvedClothingItem
  onClick: () => void
}) {
  return (
    <IconButton
      variant="ghost"
      label={`${item.clothingType.name} entfernen`}
      tooltip="Entfernen"
      icon={<Trash2 className="size-4" aria-hidden="true" />}
      onClick={onClick}
    />
  )
}

/** Where a piece is recorded, when that is not the pool. */
export function OriginToken({ item }: { item: ResolvedClothingItem }) {
  const label = useLocationLabel()
  if (item.location?.type === "POOL") return null
  return (
    <div className="mt-1">
      <Token
        label={label(item.location)}
        color="orange"
        icon={
          item.location ? (
            <MapPin className="size-4" aria-hidden="true" />
          ) : (
            <MapPinOff className="size-4" aria-hidden="true" />
          )
        }
      />
    </div>
  )
}

/** Scanner state in one line, manual search as fallback, barcode help. */
export function ScanBar({
  onItem,
  children,
}: {
  onItem: (item: ResolvedClothingItem) => void
  children?: ReactNode
}) {
  const [isManual, setIsManual] = useState(false)
  const [query, setQuery] = useState("")
  const { isScanning, lastItem } = useScanner(onItem)
  const searchSource = useItemSearchSource()

  return (
    <div>
      {isManual ? (
        <Typeahead<ItemSearchResult>
          label="Kleidungsstück"
          isLabelHidden
          placeholder="Kleidungsstück suchen..."
          searchSource={searchSource}
          value={null}
          onChange={(result) => {
            if (result) onItem(result.auxiliaryData)
          }}
          onChangeQuery={setQuery}
          minQueryLength={2}
          size="lg"
          width="100%"
          hasClear={false}
          emptySearchText={
            query.length < 2
              ? "Mindestens 2 Zeichen eingeben..."
              : "Keine Ergebnisse."
          }
        />
      ) : (
        <output className="flex min-h-11 items-start gap-3">
          <span className="flex h-6 items-center">
            <StatusDot
              variant={isScanning ? "warning" : "success"}
              label={isScanning ? "Barcode wird verarbeitet" : "Scanner bereit"}
              isPulsing
            />
          </span>
          <span className="min-w-0">
            <Text as="p" display="block" weight="medium">
              {isScanning
                ? "Barcode wird verarbeitet…"
                : "Scanner bereit – einfach scannen"}
            </Text>
            {lastItem && (
              <Text as="p" display="block" type="supporting" textWrap="pretty">
                Zuletzt: {itemName(lastItem)}
              </Text>
            )}
          </span>
        </output>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="lg"
          label={
            isManual
              ? "Stattdessen Scanner verwenden"
              : "Stattdessen manuell suchen"
          }
          onClick={() => setIsManual(!isManual)}
        />
        {children}
        <BarcodeImagesGallery />
      </div>
    </div>
  )
}

export function ListHeading({
  title,
  count,
}: {
  title: string
  count: number
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border-emphasized pb-2">
      <Heading level={3} className="text-lg">
        {title}
      </Heading>
      <Text color="secondary" hasTabularNumbers>
        {countLabel(count)}
      </Text>
    </div>
  )
}

export function TargetList({
  targets,
  onSelect,
  selectedId,
}: {
  targets: { value: string; label: string; location: { id: number } }[]
  onSelect: (id: number) => void
  selectedId: number | null | undefined
}) {
  return (
    <ul className="border-t border-border">
      {targets.map((target) => (
        <li key={target.value} className="border-b border-border">
          <button
            type="button"
            aria-pressed={selectedId === target.location.id}
            onClick={() => onSelect(target.location.id)}
            className="flex min-h-16 w-full cursor-pointer items-center justify-between gap-4 py-3 text-left text-lg font-medium hover:text-(--color-text-accent) aria-pressed:text-(--color-text-accent)"
          >
            <span className="min-w-0">{target.label}</span>
            {selectedId === target.location.id ? (
              <Check className="size-5 shrink-0" aria-hidden="true" />
            ) : (
              <ArrowRight
                className="size-5 shrink-0 text-(--color-icon-accent)"
                aria-hidden="true"
              />
            )}
          </button>
        </li>
      ))}
    </ul>
  )
}

/** The printed slip: the only box on the page. */
export function Sheet({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-border-emphasized px-4 sm:px-8">
      {children}
    </div>
  )
}

export function SheetRow({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="grid gap-x-6 gap-y-1 border-b border-border py-4 last:border-b-0 sm:grid-cols-[9rem_minmax(0,1fr)]">
      <Text color="secondary">{label}</Text>
      <div className="min-w-0">{children}</div>
    </div>
  )
}

export function SheetItems({
  items,
  emptyText,
}: {
  items: ResolvedClothingItem[]
  emptyText: string
}) {
  if (items.length === 0) return <Text color="secondary">{emptyText}</Text>
  return (
    <ul>
      {items.map((item) => (
        <li
          key={item.clothingItem.id}
          className="flex flex-col py-1 sm:flex-row sm:justify-between sm:gap-4 sm:py-0.5"
        >
          <Text weight="medium" textWrap="pretty">
            {itemName(item)}
          </Text>
          <Text type="supporting" hasTabularNumbers>
            {itemBarcode(item)}
          </Text>
        </li>
      ))}
    </ul>
  )
}

export function Done({
  message,
  onOverview,
  onRestart,
  children,
}: {
  message: string
  onOverview: () => void
  onRestart: () => void
  children: ReactNode
}) {
  const overview = useRef(onOverview)
  overview.current = onOverview
  const [elapsed] = useState(() => () => overview.current())
  const seconds = useSuccessRedirect(elapsed)
  useEffect(() => window.scrollTo(0, 0), [])

  return (
    <Sheet>
      <div className="border-b border-border py-6">
        <div className="flex items-center gap-3">
          <Check
            className="size-7 shrink-0 text-(--color-icon-accent)"
            aria-hidden="true"
          />
          <Heading level={2} className="text-2xl">
            Vorgang abgeschlossen
          </Heading>
        </div>
        <Text as="p" display="block" color="secondary" textWrap="pretty">
          {message}
        </Text>
      </div>
      {children}
      <div className="border-t border-border py-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            label="Zur Übersicht"
            variant="primary"
            size="lg"
            onClick={onOverview}
          />
          <Button label="Neuen Vorgang starten" size="lg" onClick={onRestart} />
        </div>
        <Text
          as="p"
          display="block"
          type="supporting"
          className="mt-3"
          hasTabularNumbers
        >
          Weiterleitung zur Übersicht in {seconds}{" "}
          {seconds === 1 ? "Sekunde" : "Sekunden"}…
        </Text>
      </div>
    </Sheet>
  )
}
