import { BottomSheet } from "@astryxdesign/core/BottomSheet"
import { Button } from "@astryxdesign/core/Button"
import { CheckboxList, CheckboxListItem } from "@astryxdesign/core/CheckboxList"
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Selector } from "@astryxdesign/core/Selector"
import {
  pixel,
  proportional,
  Table,
  type TableColumn,
} from "@astryxdesign/core/Table"
import {
  type ReturnTarget,
  useLocationLabel,
  useReturnFlow,
} from "@lab/shared/flows"
import { countLabel, itemBarcode } from "@lab/shared/labels"
import { Trash2 } from "lucide-react"
import { useState } from "react"
import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import { useClothingItems } from "#/clothing/service/clothingItemsQueries"
import { useClothingLocations } from "#/clothing/service/clothingLocationsQueries"
import { hyphenate } from "./matrix"
import { Loading, PageHeader, Panel, useLayout } from "./parts"
import {
  Done,
  ItemLine,
  ListNote,
  PhoneBar,
  ReceiptLine,
  RowAction,
  ScanInput,
  SubmitBlock,
  TargetPicker,
  Workbench,
} from "./workbench"

type Row = ResolvedClothingItem & Record<string, unknown>

/** PROPOSAL: one screen instead of the four-step wizard. */
export function Return({ returnTarget }: { returnTarget: ReturnTarget }) {
  const flow = useReturnFlow(returnTarget)
  const layout = useLayout()
  const locations = useClothingLocations()
  const locationLabel = useLocationLabel()
  const [isLockerOpen, setIsLockerOpen] = useState(false)
  const { state, returnItems, target } = flow
  const count = returnItems.length
  const isDone = state.step === 4
  const isPool = returnTarget === "POOL"
  const targetNoun = isPool ? "Pool" : "Wäschekorb"
  const missing =
    count === 0
      ? "Es fehlt noch: Kleidung erfassen."
      : !target
        ? `Es fehlt noch: ${targetNoun} wählen.`
        : undefined

  const header = (
    <PageHeader
      title={flow.title}
      meta={layout === "phone" ? undefined : countLabel(count)}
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
  if (flow.targets.length === 0) {
    return (
      <>
        {header}
        <div className="p-8">
          <EmptyState
            title={
              isPool
                ? "Keine Pool-Standorte eingerichtet."
                : "Keine Wäsche-Standorte eingerichtet."
            }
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

  const size = (item: ResolvedClothingItem) =>
    item.clothingItem.size === "Einheitsgröße"
      ? "Einh."
      : item.clothingItem.size

  const columns: TableColumn<Row>[] = [
    {
      key: "type",
      header: "Typ",
      width: proportional(1.4, { minWidth: 180 }),
      renderCell: (item) => (
        <span lang="de" className="block leading-tight whitespace-normal">
          {hyphenate(item.clothingType.name)}
          <span className="block font-mono text-xs text-(--color-text-secondary)">
            {itemBarcode(item) ?? "-"}
          </span>
        </span>
      ),
    },
    {
      key: "size",
      header: "Größe",
      width: pixel(70),
      renderCell: (item) => (
        <span className="font-semibold tabular-nums">{size(item)}</span>
      ),
    },
    {
      key: "location",
      header: "Erfasster Standort",
      width: proportional(1, { minWidth: 120 }),
      renderCell: (item) => (
        <span
          className="line-clamp-2 leading-tight whitespace-normal"
          title={locationLabel(item.location)}
        >
          {locationLabel(item.location)}
        </span>
      ),
    },
    ...(isDone
      ? []
      : [
          {
            key: "remove",
            header: <span className="sr-only">Entfernen</span>,
            width: pixel(52),
            renderCell: (item: Row) => (
              <RowAction
                label={`${item.clothingType.name} entfernen`}
                icon={<Trash2 className="size-4" />}
                onClick={() => flow.removeItem(item.clothingItem.id)}
              />
            ),
          },
        ]),
  ]

  // A table needs about 540 px; narrower columns get the two-line list.
  const list = (
    <Panel title={`Rückgabe (${count})`}>
      {count === 0 ? (
        <ListNote>
          Noch nichts erfasst. Scanne die Kleidung oder wähle sie aus einem
          Spind.
        </ListNote>
      ) : layout === "desktop" ? (
        <Table<Row>
          data={returnItems as Row[]}
          columns={columns}
          idKey={(item) => item.clothingItem.id}
          density="compact"
          hasHover
        />
      ) : (
        <ul className="divide-y divide-border">
          {returnItems.map((item) => (
            <ItemLine
              key={item.clothingItem.id}
              item={item}
              meta={
                <span className="text-xs text-(--color-text-secondary)">
                  {locationLabel(item.location)}
                </span>
              }
              actions={
                isDone ? undefined : (
                  <RowAction
                    label={`${item.clothingType.name} entfernen`}
                    icon={<Trash2 className="size-4" />}
                    onClick={() => flow.removeItem(item.clothingItem.id)}
                  />
                )
              }
            />
          ))}
        </ul>
      )}
    </Panel>
  )

  const summary = (
    <>
      <ReceiptLine label="Rückgabe" value={countLabel(count)} />
      <ReceiptLine label="Ziel" value={target?.label ?? "Noch nicht gewählt"} />
    </>
  )

  if (isDone) {
    return (
      <>
        {header}
        <div className="flex flex-col-reverse items-stretch gap-3 p-3 md:grid md:grid-cols-[minmax(0,1fr)_19rem] md:items-start md:p-4">
          {list}
          <Done
            message="Die Rückgabe wurde erfolgreich abgeschlossen."
            summary={summary}
            onLeave={flow.leave}
            onRestart={flow.reset}
          />
        </div>
      </>
    )
  }

  const picker = (
    <TargetPicker
      label={isPool ? "In welchen Pool?" : "In welchen Wäschekorb?"}
      emptyText=""
      targets={flow.targets}
      selectedId={target?.location.id}
      onSelect={(id) => {
        flow.selectTarget(id)
        flow.goToStep(1)
      }}
    />
  )
  const submit = () => void flow.submit()

  return (
    <>
      {header}
      <Workbench
        input={
          <ScanInput onItem={flow.addItem}>
            <Button
              label="Aus Spind auswählen"
              width="100%"
              onClick={() => setIsLockerOpen(true)}
            />
          </ScanInput>
        }
        lists={list}
        receipt={
          layout === "phone" ? (
            <Panel>
              <div className="p-3">{picker}</div>
            </Panel>
          ) : (
            <Panel title="Beleg">
              <div className="flex flex-col gap-3 p-3">
                <dl className="flex flex-col gap-1.5">{summary}</dl>
                <div className="border-t border-border pt-3">{picker}</div>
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
            counts={`Rückgabe ${count}`}
            missing={missing}
            isPending={flow.isPending}
            onSubmit={submit}
          >
            <h2 className="text-base font-semibold">Beleg</h2>
            <dl className="flex flex-col gap-1.5">{summary}</dl>
          </PhoneBar>
        }
      />
      {isLockerOpen && (
        <LockerPicker
          lockers={flow.lockers}
          existingIds={new Set(returnItems.map((i) => i.clothingItem.id))}
          onAdd={(items) => {
            for (const item of items) flow.addItem(item)
          }}
          onClose={() => setIsLockerOpen(false)}
        />
      )}
    </>
  )
}

function LockerPicker({
  lockers,
  existingIds,
  onAdd,
  onClose,
}: {
  lockers: { value: string; label: string }[]
  existingIds: Set<number>
  onAdd: (items: ResolvedClothingItem[]) => void
  onClose: () => void
}) {
  const layout = useLayout()
  const { data } = useClothingItems()
  const [lockerId, setLockerId] = useState("")
  const [checked, setChecked] = useState<string[]>([])
  const items = (data ?? []).filter(
    (item) => String(item.clothingItem.locationId) === lockerId,
  )
  const selected = items.filter(
    (item) =>
      checked.includes(String(item.clothingItem.id)) &&
      !existingIds.has(item.clothingItem.id),
  )

  const body = (
    <div className="flex flex-col gap-3">
      <Selector
        label="Spind"
        isLabelHidden
        options={lockers}
        value={lockerId}
        onChange={(value) => {
          setLockerId(value)
          setChecked([])
        }}
        hasSearch
        width="100%"
        placeholder="Spind auswählen..."
        searchPlaceholder="Spind suchen..."
        emptySearchText="Kein Spind gefunden."
      />
      {lockerId !== "" && items.length === 0 && (
        <ListNote>Keine Kleidung in diesem Spind.</ListNote>
      )}
      {items.length > 0 && (
        <CheckboxList
          label="Kleidung im Spind"
          isLabelHidden
          hasDividers
          density="compact"
          value={[
            ...checked,
            ...items
              .filter((i) => existingIds.has(i.clothingItem.id))
              .map((i) => String(i.clothingItem.id)),
          ]}
          onChange={setChecked}
        >
          {items.map((item) => (
            <CheckboxListItem
              key={item.clothingItem.id}
              value={String(item.clothingItem.id)}
              label={`${item.clothingType.name} – ${item.clothingItem.size}`}
              description={itemBarcode(item)}
              isDisabled={existingIds.has(item.clothingItem.id)}
            />
          ))}
        </CheckboxList>
      )}
      <div className="flex justify-end gap-2">
        <Button label="Abbrechen" onClick={onClose} />
        <Button
          label="Hinzufügen"
          variant="primary"
          isDisabled={selected.length === 0}
          onClick={() => {
            onAdd(selected)
            onClose()
          }}
        />
      </div>
    </div>
  )

  if (layout === "phone") {
    return (
      <BottomSheet
        isOpen
        onOpenChange={onClose}
        label="Aus Spind auswählen"
        height="tall"
        purpose="form"
      >
        <div className="flex flex-col gap-3 p-4">
          <h2 className="text-base font-semibold">Aus Spind auswählen</h2>
          {body}
        </div>
      </BottomSheet>
    )
  }
  return (
    <Dialog isOpen onOpenChange={onClose} width={512} purpose="form">
      <div className="flex flex-col gap-3">
        <DialogHeader title="Aus Spind auswählen" onOpenChange={onClose} />
        {body}
      </div>
    </Dialog>
  )
}
