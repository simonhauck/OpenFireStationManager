import { Button } from "@astryxdesign/core/Button"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { IconButton } from "@astryxdesign/core/IconButton"
import { type ReturnTarget, useReturnFlow } from "@lab/shared/flows"
import { Trash2 } from "lucide-react"
import { useState } from "react"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import {
  FocusFrame,
  ItemLine,
  ReviewBlock,
  ScanZone,
  Success,
  TargetTiles,
  targetSentence,
} from "./flowParts"
import { LockerPicker } from "./LockerPicker"

export function Return({ returnTarget }: { returnTarget: ReturnTarget }) {
  const flow = useReturnFlow(returnTarget)
  const [isPickerOpen, setIsPickerOpen] = useState(false)
  const { state, returnItems, targets, title } = flow
  const { step } = state
  const existingIds = new Set(returnItems.map((i) => i.clothingItem.id))

  if (step === 4) {
    return (
      <Success
        message="Die Rückgabe wurde erfolgreich abgeschlossen."
        counts={[{ label: "Rückgabe", count: returnItems.length }]}
        onLeave={flow.leave}
        onReset={flow.reset}
      />
    )
  }

  const frame = {
    title,
    step,
    steps: 4,
    onCancel: flow.leave,
    onBack: step === 1 ? flow.leave : flow.goBack,
  }
  const next = (isDisabled: boolean, onClick: () => void) => (
    <Button
      label="Weiter"
      variant="primary"
      size="lg"
      isDisabled={isDisabled}
      onClick={onClick}
    />
  )

  if (step === 1) {
    const destinationOf = (item: ResolvedClothingItem) =>
      existingIds.has(item.clothingItem.id) ? "Rückgabe" : undefined
    return (
      <FocusFrame
        {...frame}
        question="Kleidung scannen"
        primary={next(returnItems.length === 0, flow.advanceToTarget)}
      >
        {targets.length === 0 ? (
          <EmptyState
            title={
              returnTarget === "WAESCHE"
                ? "Keine Wäsche-Standorte eingerichtet."
                : "Keine Pool-Standorte eingerichtet."
            }
            actions={
              <Button
                label="Standorte öffnen"
                href="/clothing-management/locations"
              />
            }
          />
        ) : (
          <>
            <ScanZone
              onItem={flow.addItem}
              destinationOf={destinationOf}
              extra={
                <Button
                  size="lg"
                  label="Aus Spind auswählen"
                  onClick={() => setIsPickerOpen(true)}
                />
              }
            />
            {returnItems.length > 0 && (
              <section
                aria-label="Rückgabe"
                className="overflow-hidden rounded-lg border border-border bg-surface"
              >
                <div className="flex items-baseline justify-between border-border border-b-2 px-4 py-3">
                  <h2 className="font-bold font-heading text-2xl">Rückgabe</h2>
                  <span className="font-bold font-heading text-2xl tabular-nums">
                    {returnItems.length}
                  </span>
                </div>
                <ul className="divide-y divide-border">
                  {returnItems.map((item) => (
                    <ItemLine
                      key={item.clothingItem.id}
                      item={item}
                      actions={
                        <IconButton
                          variant="ghost"
                          label={`${item.clothingType.name} entfernen`}
                          tooltip="Entfernen"
                          icon={<Trash2 className="size-5" />}
                          onClick={() => flow.removeItem(item.clothingItem.id)}
                        />
                      }
                    />
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
        <LockerPicker
          isOpen={isPickerOpen}
          onClose={() => setIsPickerOpen(false)}
          lockers={flow.lockers}
          existingIds={existingIds}
          onAdd={(items) => {
            for (const item of items) flow.addItem(item)
          }}
        />
      </FocusFrame>
    )
  }

  if (step === 2) {
    return (
      <FocusFrame
        {...frame}
        question={
          returnTarget === "POOL"
            ? "In welchen Pool?"
            : "In welchen Wäschekorb?"
        }
        primary={next(!flow.target, () => flow.goToStep(3))}
      >
        <TargetTiles
          kind={returnTarget}
          targets={targets}
          selectedId={state.returnLocationId}
          onSelect={flow.selectTarget}
        />
      </FocusFrame>
    )
  }

  return (
    <FocusFrame
      {...frame}
      question="Alles richtig?"
      primary={
        <Button
          label="Bestätigen"
          variant="primary"
          size="lg"
          isLoading={flow.isPending}
          onClick={() => void flow.submit()}
        />
      }
    >
      <ReviewBlock
        title="Rückgabe"
        target={targetSentence(returnItems.length, flow.target?.label ?? "–")}
        items={returnItems}
        emptyText="Keine Kleidung ausgewählt."
      />
    </FocusFrame>
  )
}
