import { Button } from "@astryxdesign/core/Button"
import { CheckboxListItem } from "@astryxdesign/core/CheckboxList"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { IconButton } from "@astryxdesign/core/IconButton"
import { List } from "@astryxdesign/core/List"
import { Selector } from "@astryxdesign/core/Selector"
import { Tab, TabList } from "@astryxdesign/core/TabList"
import { Text } from "@astryxdesign/core/Text"
import { Token } from "@astryxdesign/core/Token"
import { useCheckoutFlow, useLocationLabel } from "@lab/shared/flows"
import { itemBarcode } from "@lab/shared/labels"
import { ArrowRightLeft, MapPin, MapPinOff, Trash2 } from "lucide-react"
import { type ReactNode, useState } from "react"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import {
  FocusFrame,
  ItemLine,
  ReviewBlock,
  ScanZone,
  SizeMark,
  Success,
  TargetTiles,
  targetSentence,
} from "./flowParts"
import { useIsPhone } from "./parts"

type Flow = ReturnType<typeof useCheckoutFlow>
type Side = "take" | "return"

/** Shows the recorded location of pieces that don't come from the pool. */
function Origin({ item }: { item: ResolvedClothingItem }) {
  const locationLabel = useLocationLabel()
  if (item.location?.type === "POOL") return null
  const label = locationLabel(item.location ?? undefined)
  return (
    <span className="mt-1 max-w-full" title={label}>
      <Token
        label={label}
        color="orange"
        icon={
          item.location ? (
            <MapPin className="size-4" />
          ) : (
            <MapPinOff className="size-4" />
          )
        }
      />
    </span>
  )
}

function SideList({
  title,
  count,
  isTitleShown,
  children,
}: {
  title: string
  count: number
  isTitleShown: boolean
  children: ReactNode
}) {
  return (
    <section
      aria-label={title}
      className="overflow-hidden rounded-lg border border-border bg-surface"
    >
      {isTitleShown && (
        <div className="flex items-baseline justify-between border-border border-b-2 px-4 py-3">
          <h2 className="font-bold font-heading text-2xl">{title}</h2>
          <span className="font-bold font-heading text-2xl tabular-nums">
            {count}
          </span>
        </div>
      )}
      {children}
    </section>
  )
}

function Hint({ children }: { children: ReactNode }) {
  return <p className="p-4 text-secondary">{children}</p>
}

function ScanStep({ flow }: { flow: Flow }) {
  const isPhone = useIsPhone()
  const [side, setSide] = useState<Side>("take")
  const { state, takeItems, lockerItems, foreignReturnItems } = flow
  const targetName = flow.target?.label ?? "–"

  function handleItem(item: ResolvedClothingItem) {
    const id = item.clothingItem.id
    const isAtTarget = item.clothingItem.locationId === state.targetLocationId
    setSide(isAtTarget ? "return" : "take")
    if (takeItems.some((i) => i.clothingItem.id === id)) return
    flow.handleResolved(item)
  }

  function destinationOf(item: ResolvedClothingItem) {
    const id = item.clothingItem.id
    if (takeItems.some((i) => i.clothingItem.id === id)) return "Ausgabe"
    if (state.returnItemIds.has(id)) return "Rückgabe"
    return undefined
  }

  const take = (
    <SideList title="Ausgabe" count={takeItems.length} isTitleShown={!isPhone}>
      {takeItems.length === 0 ? (
        <Hint>Noch nichts erfasst – scanne Kleidung zum Mitnehmen.</Hint>
      ) : (
        <ul className="divide-y divide-border">
          {takeItems.map((item) => (
            <ItemLine
              key={item.clothingItem.id}
              item={item}
              note={<Origin item={item} />}
              actions={
                <>
                  <IconButton
                    variant="ghost"
                    size="md"
                    label={`${item.clothingType.name} zur Rückgabe verschieben`}
                    tooltip="Zur Rückgabe verschieben"
                    icon={<ArrowRightLeft className="size-5" />}
                    onClick={() => flow.moveItemToReturn(item)}
                  />
                  <IconButton
                    variant="ghost"
                    size="md"
                    label={`${item.clothingType.name} entfernen`}
                    tooltip="Entfernen"
                    icon={<Trash2 className="size-5" />}
                    onClick={() => flow.removeItem(item.clothingItem.id)}
                  />
                </>
              }
            />
          ))}
        </ul>
      )}
    </SideList>
  )

  const giveBack = (
    <SideList
      title="Rückgabe"
      count={state.returnItemIds.size}
      isTitleShown={!isPhone}
    >
      <p className="px-4 pt-3 text-secondary text-sm">
        Alle Kleidungsstücke in {targetName}
      </p>
      {lockerItems.length === 0 && foreignReturnItems.length === 0 && (
        <Hint>Keine Kleidung im Spind.</Hint>
      )}
      {lockerItems.length > 0 && (
        <div className="px-1 py-1">
          <List hasDividers>
            {lockerItems.map((item) => (
              <CheckboxListItem
                key={item.clothingItem.id}
                label={
                  <span
                    lang="de"
                    className="hyphens-auto whitespace-normal font-semibold"
                  >
                    {item.clothingType.name}
                  </span>
                }
                aria-label={`${item.clothingType.name} – ${item.clothingItem.size}`}
                description={itemBarcode(item)}
                endContent={<SizeMark size={item.clothingItem.size} />}
                isChecked={state.returnItemIds.has(item.clothingItem.id)}
                onCheck={() => flow.toggleReturnItem(item.clothingItem.id)}
              />
            ))}
          </List>
        </div>
      )}
      {foreignReturnItems.length > 0 && (
        <div className="border-border border-t-2">
          <h3 className="px-4 pt-3 font-bold font-heading text-lg">
            Nicht im Spind
          </h3>
          <ul className="divide-y divide-border">
            {foreignReturnItems.map((item) => (
              <ItemLine
                key={item.clothingItem.id}
                item={item}
                note={<Origin item={item} />}
                actions={
                  <IconButton
                    variant="ghost"
                    size="md"
                    label={`${item.clothingType.name} zur Ausgabe verschieben`}
                    tooltip="Zur Ausgabe verschieben"
                    icon={<ArrowRightLeft className="size-5" />}
                    onClick={() => flow.moveItemToTake(item)}
                  />
                }
              />
            ))}
          </ul>
        </div>
      )}
    </SideList>
  )

  return (
    <>
      {!isPhone && (
        <Text color="secondary">
          Neue Kleidung landet bei Ausgabe, Kleidung aus dem Spind bei Rückgabe.
        </Text>
      )}
      <ScanZone onItem={handleItem} destinationOf={destinationOf} />
      {isPhone ? (
        <div className="flex flex-col gap-3">
          <TabList
            value={side}
            onChange={(value) => setSide(value as Side)}
            layout="fill"
            size="lg"
            hasDivider
          >
            <Tab value="take" label={`Ausgabe (${takeItems.length})`} />
            <Tab
              value="return"
              label={`Rückgabe (${state.returnItemIds.size})`}
            />
          </TabList>
          {side === "take" ? take : giveBack}
        </div>
      ) : (
        <div className="grid grid-cols-2 items-start gap-4">
          {take}
          {giveBack}
        </div>
      )}
    </>
  )
}

export function Checkout() {
  const flow = useCheckoutFlow()
  const { state, lockers, washLocations, takeItems, returnItems } = flow
  const { step } = state
  const targetName = flow.target?.label ?? "–"

  if (step === 5) {
    return (
      <Success
        message="Die Ausgabe wurde erfolgreich abgeschlossen. Alle Kleidungsstücke wurden korrekt verbucht."
        counts={[
          { label: "Ausgabe", count: takeItems.length },
          { label: "Rückgabe", count: state.returnItemIds.size },
        ]}
        onLeave={flow.leave}
        onReset={flow.reset}
      />
    )
  }

  const frame = {
    title: "Klamotten tauschen",
    step,
    steps: 5,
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
    return (
      <FocusFrame
        {...frame}
        question="Für welchen Spind?"
        primary={next(!flow.target, () => flow.goToStep(2))}
      >
        {lockers.length === 0 ? (
          <EmptyState
            title="Kein Spind eingerichtet"
            description="Lege zuerst einen persönlichen Standort an."
            actions={
              <Button
                label="Standorte öffnen"
                href="/clothing-management/locations"
              />
            }
          />
        ) : (
          <Selector
            label="Spind"
            isLabelHidden
            options={lockers}
            value={flow.target?.value}
            onChange={(value) => flow.selectTarget(Number(value))}
            hasSearch
            size="lg"
            width="100%"
            placeholder="Spind auswählen..."
            searchPlaceholder="Spind suchen..."
            emptySearchText="Kein Spind gefunden."
          />
        )}
      </FocusFrame>
    )
  }

  if (step === 2) {
    return (
      <FocusFrame
        {...frame}
        question="Kleidung scannen"
        primary={next(!flow.canAdvance, flow.advanceFromSwap)}
      >
        <ScanStep flow={flow} />
      </FocusFrame>
    )
  }

  if (step === 3) {
    return (
      <FocusFrame
        {...frame}
        question="In welchen Wäschekorb?"
        primary={next(!flow.wash, () => flow.goToStep(4))}
      >
        {washLocations.length === 0 ? (
          <EmptyState
            title="Keine Wäsche-Standorte gefunden."
            actions={
              <Button
                label="Standorte öffnen"
                href="/clothing-management/locations"
              />
            }
          />
        ) : (
          <TargetTiles
            kind="WAESCHE"
            targets={washLocations}
            selectedId={state.returnLocationId}
            onSelect={flow.selectWashLocation}
          />
        )}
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
      <div className="grid items-start gap-4 md:grid-cols-2">
        <ReviewBlock
          title="Ausgabe"
          target={targetSentence(takeItems.length, targetName)}
          items={takeItems}
          emptyText="Keine Kleidung ausgewählt."
        />
        <ReviewBlock
          title="Rückgabe"
          target={targetSentence(returnItems.length, flow.wash?.label ?? "–")}
          items={returnItems}
          emptyText="Keine Rückgabe."
        />
      </div>
    </FocusFrame>
  )
}
