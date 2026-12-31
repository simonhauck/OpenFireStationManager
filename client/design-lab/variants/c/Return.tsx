import { Button } from "@astryxdesign/core/Button"
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput"
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog"
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout"
import { Selector } from "@astryxdesign/core/Selector"
import { Text } from "@astryxdesign/core/Text"
import {
  type LocationOption,
  type ReturnTarget,
  useReturnFlow,
} from "@lab/shared/flows"
import { countLabel, itemBarcode } from "@lab/shared/labels"
import { useItemsTable } from "@lab/shared/useItemsTable"
import { Empty } from "@lab/variants/c/parts"
import {
  Done,
  FlowPage,
  ItemLine,
  itemName,
  ListHeading,
  RemoveButton,
  ScanBar,
  Sheet,
  SheetItems,
  SheetRow,
  StepActions,
  Steps,
  TargetList,
} from "@lab/variants/c/slip"
import { useState } from "react"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"

type Flow = ReturnType<typeof useReturnFlow>

/** "Aus Spind auswählen", as the production dialog. */
function LockerDialog({
  lockers,
  existing,
  onAdd,
  onClose,
}: {
  lockers: LocationOption[]
  existing: Set<number>
  onAdd: (item: ResolvedClothingItem) => void
  onClose: () => void
}) {
  const [lockerId, setLockerId] = useState<number>()
  const [checked, setChecked] = useState(new Set<number>())
  const { sortedRows } = useItemsTable()
  const items = sortedRows
    .filter((row) => lockerId !== undefined && row.locationId === lockerId)
    .map((row) => row.item)

  function toggle(id: number) {
    const next = new Set(checked)
    if (!next.delete(id)) next.add(id)
    setChecked(next)
  }

  return (
    <Dialog
      isOpen
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      width={512}
      purpose="form"
    >
      <Layout
        header={
          <DialogHeader
            title="Aus Spind auswählen"
            onOpenChange={() => onClose()}
          />
        }
        content={
          <LayoutContent>
            <Selector
              label="Spind"
              isLabelHidden
              options={lockers.map(({ value, label }) => ({ value, label }))}
              value={lockerId === undefined ? undefined : String(lockerId)}
              onChange={(value: string) => {
                setLockerId(Number(value))
                setChecked(new Set())
              }}
              hasSearch
              size="lg"
              width="100%"
              placeholder="Spind auswählen..."
              searchPlaceholder="Spind suchen..."
              emptySearchText="Kein Spind gefunden."
            />
            {lockerId !== undefined && items.length === 0 && (
              <p className="py-4 text-(--color-text-secondary)">
                Keine Kleidung in diesem Spind.
              </p>
            )}
            <ul className="mt-3">
              {items.map((item) => {
                const id = item.clothingItem.id
                return (
                  <li
                    key={id}
                    className="flex min-h-14 items-center border-b border-border py-2"
                  >
                    <CheckboxInput
                      label={itemName(item)}
                      description={itemBarcode(item)}
                      width="100%"
                      isDisabled={existing.has(id)}
                      value={existing.has(id) || checked.has(id)}
                      onChange={() => toggle(id)}
                    />
                  </li>
                )
              })}
            </ul>
          </LayoutContent>
        }
        footer={
          <LayoutFooter hasDivider>
            <div className="flex justify-end gap-3">
              <Button label="Abbrechen" size="lg" onClick={onClose} />
              <Button
                label="Hinzufügen"
                variant="primary"
                size="lg"
                isDisabled={checked.size === 0}
                onClick={() => {
                  for (const item of items) {
                    if (checked.has(item.clothingItem.id)) onAdd(item)
                  }
                  onClose()
                }}
              />
            </div>
          </LayoutFooter>
        }
      />
    </Dialog>
  )
}

function PickStep({ flow }: { flow: Flow }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  return (
    <>
      <ScanBar onItem={flow.addItem}>
        <Button
          label="Aus Spind auswählen"
          size="lg"
          onClick={() => setIsDialogOpen(true)}
        />
      </ScanBar>
      <div className="mt-8">
        <ListHeading
          title="Ausgewählte Kleidung"
          count={flow.returnItems.length}
        />
        {flow.returnItems.length === 0 && (
          <p className="py-4 text-(--color-text-secondary)">
            Noch nichts erfasst. Scanne Kleidung oder wähle sie aus einem Spind.
          </p>
        )}
        <ul>
          {flow.returnItems.map((item) => (
            <ItemLine
              key={item.clothingItem.id}
              item={item}
              actions={
                <RemoveButton
                  item={item}
                  onClick={() => flow.removeItem(item.clothingItem.id)}
                />
              }
            />
          ))}
        </ul>
      </div>
      {isDialogOpen && (
        <LockerDialog
          lockers={flow.lockers}
          existing={new Set(flow.returnItems.map((i) => i.clothingItem.id))}
          onAdd={flow.addItem}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
      <StepActions
        primary={
          <Button
            label="Weiter"
            variant="primary"
            size="lg"
            isDisabled={flow.returnItems.length === 0}
            onClick={flow.advanceToTarget}
          />
        }
      />
    </>
  )
}

function Slip({ flow }: { flow: Flow }) {
  return (
    <>
      <SheetRow label={`Rückgabe (${flow.returnItems.length})`}>
        <SheetItems
          items={flow.returnItems}
          emptyText="Keine Kleidung ausgewählt."
        />
      </SheetRow>
      <SheetRow label="Ziel">
        <Text weight="medium">{flow.target?.label}</Text>
      </SheetRow>
    </>
  )
}

export function Return({ target }: { target: ReturnTarget }) {
  const flow = useReturnFlow(target)
  const { state, title } = flow

  if (state.step === 4) {
    return (
      <FlowPage title={title}>
        <Done
          message="Die Rückgabe wurde erfolgreich abgeschlossen."
          onOverview={flow.leave}
          onRestart={flow.reset}
        >
          <Slip flow={flow} />
        </Done>
      </FlowPage>
    )
  }

  if (flow.targets.length === 0) {
    return (
      <FlowPage title={title} onCancel={flow.leave}>
        <Empty
          title={
            target === "WAESCHE"
              ? "Keine Wäsche-Standorte eingerichtet."
              : "Keine Pool-Standorte eingerichtet."
          }
          action={
            <Button
              label="Standorte verwalten"
              variant="primary"
              href="/clothing-management/locations"
            />
          }
        />
      </FlowPage>
    )
  }

  return (
    <FlowPage title={title} onCancel={flow.leave}>
      <Steps
        active={state.step}
        onEdit={(step) => flow.goToStep(step as 1 | 2)}
        steps={[
          {
            title: "Kleidung auswählen",
            result: countLabel(flow.returnItems.length),
            content: <PickStep flow={flow} />,
          },
          {
            title: "Ziel wählen",
            result: flow.target?.label,
            content: (
              <>
                <p className="mb-4 text-(--color-text-secondary)">
                  {target === "POOL"
                    ? "Wähle den Pool-Standort aus, in den die Kleidung zurückgegeben wird."
                    : "Wähle den Wäschekorb aus, in den die Kleidung soll."}
                </p>
                <TargetList
                  targets={flow.targets}
                  selectedId={state.returnLocationId}
                  onSelect={flow.selectTarget}
                />
                <StepActions back={flow.goBack} />
              </>
            ),
          },
          {
            title: "Überprüfen",
            result: null,
            content: (
              <>
                <Sheet>
                  <Slip flow={flow} />
                </Sheet>
                <StepActions
                  back={flow.goBack}
                  primary={
                    <Button
                      label={flow.isPending ? "Wird gesendet…" : "Bestätigen"}
                      variant="primary"
                      size="lg"
                      isDisabled={flow.isPending}
                      onClick={() => void flow.submit()}
                    />
                  }
                />
              </>
            ),
          },
        ]}
      />
    </FlowPage>
  )
}
