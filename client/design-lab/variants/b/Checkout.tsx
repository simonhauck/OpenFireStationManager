import { Button } from "@astryxdesign/core/Button"
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Selector } from "@astryxdesign/core/Selector"
import { useToast } from "@astryxdesign/core/Toast"
import { useCheckoutFlow } from "@lab/shared/flows"
import { countLabel, itemBarcode } from "@lab/shared/labels"
import { ArrowLeftRight, Trash2 } from "lucide-react"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import { useClothingLocations } from "#/clothing/service/clothingLocationsQueries"
import { hyphenate } from "./matrix"
import { Loading, PageHeader, Panel, useLayout } from "./parts"
import {
  Done,
  ItemLine,
  ListNote,
  OriginToken,
  PhoneBar,
  ReceiptLine,
  RowAction,
  ScanInput,
  SubmitBlock,
  TargetPicker,
  Workbench,
} from "./workbench"

/** PROPOSAL: one screen instead of the five-step wizard. */
export function Checkout() {
  const flow = useCheckoutFlow()
  const layout = useLayout()
  const locations = useClothingLocations()
  const showToast = useToast()
  const { state, target, wash } = flow
  const isDone = state.step === 5

  /** Suggested returns are only recomputed while the flow is on step 2. */
  const resume = () => {
    if (state.step !== 2) flow.goToStep(2)
  }

  const handleItem = (item: ResolvedClothingItem) => {
    if (!target) {
      showToast({
        body: "Wähle zuerst einen Spind.",
        type: "info",
        isAutoHide: true,
      })
      return
    }
    flow.handleResolved(item)
    resume()
  }

  const selectSpind = (id: number) => {
    flow.selectTarget(id)
    // Pieces already listed as Ausgabe that sit in this Spind are returns.
    for (const item of flow.takeItems) {
      if (item.clothingItem.locationId === id) flow.moveItemToReturn(item)
    }
  }

  const selectWash = (id: number) => {
    flow.selectWashLocation(id)
    flow.goToStep(2)
  }

  const takeCount = flow.takeItems.length
  const returnCount = state.returnItemIds.size
  const missing = !target
    ? "Es fehlt noch: Spind wählen."
    : !flow.canAdvance
      ? "Es fehlt noch: Kleidung erfassen."
      : flow.needsWash && !wash
        ? "Es fehlt noch: Wäschekorb wählen."
        : undefined
  const counts = `Ausgabe ${takeCount} · Rückgabe ${returnCount}`

  const header = (
    <PageHeader
      title="Klamotten tauschen"
      meta={layout === "phone" ? undefined : target?.label}
      actions={
        isDone ? undefined : (
          <Button label="Abbrechen" onClick={() => flow.leave()} />
        )
      }
    />
  )

  if (locations.isLoading) {
    return (
      <>
        {header}
        <Loading />
      </>
    )
  }
  if (flow.lockers.length === 0) {
    return (
      <>
        {header}
        <div className="p-8">
          <EmptyState
            title="Noch keine Spinde angelegt"
            description="Zum Tauschen braucht es mindestens einen Spind."
            actions={
              <Button
                label="Standorte"
                variant="primary"
                href="/clothing-management/locations"
              />
            }
          />
        </div>
      </>
    )
  }

  const summary = (
    <>
      <ReceiptLine
        label="Spind"
        value={target?.label ?? "Noch nicht gewählt"}
      />
      <ReceiptLine label="Ausgabe" value={countLabel(takeCount)} />
      <ReceiptLine label="Rückgabe" value={countLabel(returnCount)} />
      {returnCount > 0 && (
        <ReceiptLine label="Wäschekorb" value={wash?.label ?? "Offen"} />
      )}
    </>
  )

  const booked = (title: string, items: ResolvedClothingItem[]) => (
    <Panel title={`${title} (${items.length})`}>
      {items.length === 0 ? (
        <ListNote>Keine {title}.</ListNote>
      ) : (
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <ItemLine key={item.clothingItem.id} item={item} />
          ))}
        </ul>
      )}
    </Panel>
  )

  if (isDone) {
    const done = (
      <Done
        message="Die Ausgabe wurde erfolgreich abgeschlossen. Alle Kleidungsstücke wurden korrekt verbucht."
        summary={summary}
        onLeave={flow.leave}
        onRestart={flow.reset}
      />
    )
    return (
      <>
        {header}
        <div className="flex flex-col-reverse items-stretch gap-3 p-3 md:grid md:grid-cols-[minmax(0,1fr)_19rem] md:items-start md:p-4">
          <div className="grid items-start gap-3 min-[1200px]:grid-cols-2">
            {booked("Ausgabe", flow.takeItems)}
            {booked("Rückgabe", flow.returnItems)}
          </div>
          {done}
        </div>
      </>
    )
  }

  const washPicker = (
    <TargetPicker
      label="In welchen Wäschekorb?"
      emptyText="Keine Wäsche-Standorte gefunden."
      targets={flow.washLocations}
      selectedId={wash?.location.id}
      onSelect={selectWash}
    />
  )

  const spindPicker = (
    <Panel title="Für welchen Spind?">
      <div className="p-3">
        <Selector
          label="Spind"
          isLabelHidden
          options={flow.lockers}
          value={target?.value ?? ""}
          onChange={(value) => selectSpind(Number(value))}
          hasSearch
          width="100%"
          placeholder="Spind auswählen..."
          searchPlaceholder="Spind suchen..."
          emptySearchText="Kein Spind gefunden."
        />
      </div>
    </Panel>
  )

  const takeList = (
    <Panel title={`Ausgabe (${takeCount})`}>
      {takeCount === 0 ? (
        <ListNote>
          Noch nichts erfasst – scanne Kleidung zum Mitnehmen.
        </ListNote>
      ) : (
        <ul className="divide-y divide-border">
          {flow.takeItems.map((item) => (
            <ItemLine
              key={item.clothingItem.id}
              item={item}
              meta={<OriginToken item={item} />}
              actions={
                <>
                  <RowAction
                    label={`${item.clothingType.name} zur Rückgabe verschieben`}
                    icon={<ArrowLeftRight className="size-4" />}
                    onClick={() => {
                      flow.moveItemToReturn(item)
                      resume()
                    }}
                  />
                  <RowAction
                    label={`${item.clothingType.name} entfernen`}
                    icon={<Trash2 className="size-4" />}
                    onClick={() => {
                      flow.removeItem(item.clothingItem.id)
                      resume()
                    }}
                  />
                </>
              }
            />
          ))}
        </ul>
      )}
    </Panel>
  )

  const returnList = (
    <Panel
      title={`Rückgabe (${returnCount})`}
      aside={
        target && (
          <span className="text-xs text-(--color-text-secondary)">
            Alles in {target.location.name}
          </span>
        )
      }
    >
      {!target ? (
        <ListNote>
          Hier steht, was im Spind liegt. Wähle zuerst einen Spind.
        </ListNote>
      ) : (
        flow.lockerItems.length === 0 &&
        flow.foreignReturnItems.length === 0 && (
          <ListNote>Keine Kleidung im Spind.</ListNote>
        )
      )}
      {flow.lockerItems.length > 0 && (
        <ul className="divide-y divide-border">
          {flow.lockerItems.map((item) => (
            <li
              key={item.clothingItem.id}
              className="flex min-h-12 items-center gap-2 py-1 pr-3 pl-3"
            >
              <div className="min-w-0 flex-1" lang="de">
                <CheckboxInput
                  label={hyphenate(item.clothingType.name)}
                  description={itemBarcode(item)}
                  value={state.returnItemIds.has(item.clothingItem.id)}
                  onChange={() => {
                    flow.toggleReturnItem(item.clothingItem.id)
                    resume()
                  }}
                  width="100%"
                />
              </div>
              <span className="shrink-0 text-sm font-semibold tabular-nums">
                {item.clothingItem.size}
              </span>
            </li>
          ))}
        </ul>
      )}
      {flow.foreignReturnItems.length > 0 && (
        <>
          <h4 className="border-y border-border bg-(--color-background-muted) px-3 py-1 text-xs font-semibold">
            Nicht im Spind
          </h4>
          <ul className="divide-y divide-border">
            {flow.foreignReturnItems.map((item) => (
              <ItemLine
                key={item.clothingItem.id}
                item={item}
                meta={<OriginToken item={item} />}
                actions={
                  <RowAction
                    label={`${item.clothingType.name} zur Ausgabe verschieben`}
                    icon={<ArrowLeftRight className="size-4" />}
                    onClick={() => {
                      flow.moveItemToTake(item)
                      resume()
                    }}
                  />
                }
              />
            ))}
          </ul>
        </>
      )}
    </Panel>
  )

  const isPhone = layout === "phone"
  const submit = () => void flow.submit()

  return (
    <>
      {header}
      <Workbench
        input={
          <>
            {spindPicker}
            <ScanInput onItem={handleItem} />
          </>
        }
        lists={
          <>
            {takeList}
            {returnList}
          </>
        }
        receipt={
          isPhone ? (
            returnCount > 0 && (
              <Panel>
                <div className="p-3">{washPicker}</div>
              </Panel>
            )
          ) : (
            <Panel title="Beleg">
              <div className="flex flex-col gap-3 p-3">
                <dl className="flex flex-col gap-1.5">{summary}</dl>
                {returnCount > 0 && (
                  <div className="border-t border-border pt-3">
                    {washPicker}
                  </div>
                )}
                <div className="border-t border-border pt-3">
                  <SubmitBlock
                    missing={missing}
                    isPending={flow.isPending}
                    onSubmit={submit}
                  />
                </div>
              </div>
            </Panel>
          )
        }
        bar={
          <PhoneBar
            counts={counts}
            missing={missing}
            isPending={flow.isPending}
            onSubmit={submit}
          >
            <h2 className="text-base font-semibold">Beleg</h2>
            <dl className="flex flex-col gap-1.5">{summary}</dl>
            <ul className="divide-y divide-border border-y border-border">
              {[...flow.takeItems, ...flow.returnItems].map((item) => (
                <ItemLine
                  key={item.clothingItem.id}
                  item={item}
                  meta={
                    <span className="text-xs">
                      {state.returnItemIds.has(item.clothingItem.id)
                        ? "Rückgabe"
                        : "Ausgabe"}
                    </span>
                  }
                />
              ))}
            </ul>
          </PhoneBar>
        }
      />
    </>
  )
}
