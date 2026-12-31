import { Button } from "@astryxdesign/core/Button"
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput"
import { IconButton } from "@astryxdesign/core/IconButton"
import { Selector } from "@astryxdesign/core/Selector"
import { Text } from "@astryxdesign/core/Text"
import { useCheckoutFlow } from "@lab/shared/flows"
import { countLabel, itemBarcode } from "@lab/shared/labels"
import { Empty } from "@lab/variants/c/parts"
import {
  Done,
  FlowPage,
  ItemLine,
  ItemSize,
  ListHeading,
  OriginToken,
  RemoveButton,
  ScanBar,
  Sheet,
  SheetItems,
  SheetRow,
  StepActions,
  Steps,
  TargetList,
} from "@lab/variants/c/slip"
import { ArrowRightLeft } from "lucide-react"

type Flow = ReturnType<typeof useCheckoutFlow>

function ScanStep({ flow }: { flow: Flow }) {
  const { state } = flow
  return (
    <>
      <p className="mb-5 max-w-[38rem] text-pretty text-(--color-text-secondary)">
        Einfach scannen – die App sortiert automatisch: neue Kleidung unter
        Ausgabe, Kleidung aus dem Spind unter Rückgabe. Jedes Teil lässt sich
        per Knopf verschieben.
      </p>
      <ScanBar onItem={flow.handleResolved} />

      <div className="mt-8 grid gap-x-10 gap-y-8 min-[900px]:grid-cols-2">
        <section className="min-w-0">
          <ListHeading title="Ausgabe" count={flow.takeItems.length} />
          {flow.takeItems.length === 0 && (
            <p className="py-4 text-(--color-text-secondary)">
              Noch nichts erfasst – scanne Kleidung zum Mitnehmen.
            </p>
          )}
          <ul>
            {flow.takeItems.map((item) => (
              <ItemLine
                key={item.clothingItem.id}
                item={item}
                extra={<OriginToken item={item} />}
                actions={
                  <>
                    <IconButton
                      variant="ghost"
                      label={`${item.clothingType.name} zur Rückgabe verschieben`}
                      tooltip="Zur Rückgabe verschieben"
                      icon={
                        <ArrowRightLeft className="size-4" aria-hidden="true" />
                      }
                      onClick={() => flow.moveItemToReturn(item)}
                    />
                    <RemoveButton
                      item={item}
                      onClick={() => flow.removeItem(item.clothingItem.id)}
                    />
                  </>
                }
              />
            ))}
          </ul>
        </section>

        <section className="min-w-0">
          <ListHeading title="Rückgabe" count={state.returnItemIds.size} />
          <Text as="p" display="block" type="supporting" className="pt-3 pb-1">
            Alle Kleidungsstücke in {flow.target?.label}
          </Text>
          {flow.lockerItems.length === 0 &&
            flow.foreignReturnItems.length === 0 && (
              <p className="py-3 text-(--color-text-secondary)">
                Keine Kleidung im Spind.
              </p>
            )}
          <ul>
            {flow.lockerItems.map((item) => (
              <li
                key={item.clothingItem.id}
                className="flex min-h-14 items-center gap-2 border-b border-border py-2"
              >
                <CheckboxInput
                  label={item.clothingType.name}
                  description={itemBarcode(item)}
                  width="100%"
                  value={state.returnItemIds.has(item.clothingItem.id)}
                  onChange={() => flow.toggleReturnItem(item.clothingItem.id)}
                />
                <ItemSize item={item} />
              </li>
            ))}
          </ul>
          {flow.foreignReturnItems.length > 0 && (
            <>
              <Text
                as="p"
                display="block"
                weight="medium"
                className="pt-5 pb-1"
              >
                Nicht im Spind
              </Text>
              <ul>
                {flow.foreignReturnItems.map((item) => (
                  <ItemLine
                    key={item.clothingItem.id}
                    item={item}
                    extra={<OriginToken item={item} />}
                    actions={
                      <IconButton
                        variant="ghost"
                        label={`${item.clothingType.name} zur Ausgabe verschieben`}
                        tooltip="Zur Ausgabe verschieben"
                        icon={
                          <ArrowRightLeft
                            className="size-4"
                            aria-hidden="true"
                          />
                        }
                        onClick={() => flow.moveItemToTake(item)}
                      />
                    }
                  />
                ))}
              </ul>
            </>
          )}
        </section>
      </div>

      <StepActions
        back={flow.goBack}
        primary={
          <Button
            label="Weiter"
            variant="primary"
            size="lg"
            isDisabled={!flow.canAdvance}
            onClick={flow.advanceFromSwap}
          />
        }
      />
    </>
  )
}

function Slip({ flow }: { flow: Flow }) {
  return (
    <>
      <SheetRow label="Spind">
        <Text weight="medium">{flow.target?.label}</Text>
      </SheetRow>
      <SheetRow label={`Ausgabe (${flow.takeItems.length})`}>
        <SheetItems
          items={flow.takeItems}
          emptyText="Keine Kleidung ausgewählt."
        />
      </SheetRow>
      <SheetRow label={`Rückgabe (${flow.returnItems.length})`}>
        <SheetItems items={flow.returnItems} emptyText="Keine Rückgabe." />
      </SheetRow>
      {flow.returnItems.length > 0 && (
        <SheetRow label="Ziel">
          <Text weight="medium">{flow.wash?.label}</Text>
        </SheetRow>
      )}
    </>
  )
}

export function Checkout() {
  const flow = useCheckoutFlow()
  const { state } = flow
  const title = "Klamotten tauschen"

  if (state.step === 5) {
    return (
      <FlowPage title={title}>
        <Done
          message="Die Ausgabe wurde erfolgreich abgeschlossen. Alle Kleidungsstücke wurden korrekt verbucht."
          onOverview={flow.leave}
          onRestart={flow.reset}
        >
          <Slip flow={flow} />
        </Done>
      </FlowPage>
    )
  }

  if (flow.lockers.length === 0 && state.step === 1) {
    return (
      <FlowPage title={title} onCancel={flow.leave}>
        <Empty
          title="Keine Spinde eingerichtet"
          description="Für den Tausch braucht es mindestens einen Spind."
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
        onEdit={(step) => flow.goToStep(step as 1 | 2 | 3)}
        steps={[
          {
            title: "Spind wählen",
            result: flow.target?.label,
            content: (
              <>
                <p className="mb-4 text-(--color-text-secondary)">
                  Wähle den Spind aus, für den die Ausgabe erfolgt.
                </p>
                <div className="max-w-[32rem]">
                  <Selector
                    label="Spind"
                    isLabelHidden
                    options={flow.lockers.map(({ value, label }) => ({
                      value,
                      label,
                    }))}
                    value={flow.target?.value}
                    onChange={(value: string) =>
                      flow.selectTarget(Number(value))
                    }
                    hasSearch
                    size="lg"
                    width="100%"
                    placeholder="Spind auswählen..."
                    searchPlaceholder="Spind suchen..."
                    emptySearchText="Kein Spind gefunden."
                  />
                </div>
                {flow.target && (
                  <StepActions
                    primary={
                      <Button
                        label="Weiter"
                        variant="primary"
                        size="lg"
                        onClick={() => flow.goToStep(2)}
                      />
                    }
                  />
                )}
              </>
            ),
          },
          {
            title: "Kleidung scannen",
            result: `${countLabel(flow.takeItems.length)} Ausgabe, ${countLabel(state.returnItemIds.size)} Rückgabe`,
            content: <ScanStep flow={flow} />,
          },
          {
            title: "Wäsche-Ziel wählen",
            result: flow.needsWash ? flow.wash?.label : "Keine Rückgabe",
            content: (
              <>
                <p className="mb-4 text-(--color-text-secondary)">
                  Wähle den Wäschekorb aus, in den die zurückgegebene Kleidung
                  soll.
                </p>
                {flow.washLocations.length === 0 ? (
                  <Text color="secondary">
                    Keine Wäsche-Standorte gefunden.
                  </Text>
                ) : (
                  <TargetList
                    targets={flow.washLocations}
                    selectedId={state.returnLocationId}
                    onSelect={flow.selectWashLocation}
                  />
                )}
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
