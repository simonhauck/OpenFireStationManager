import { Button } from "@astryxdesign/core/Button"
import { ClickableCard } from "@astryxdesign/core/ClickableCard"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Heading } from "@astryxdesign/core/Heading"
import { Selector } from "@astryxdesign/core/Selector"
import { Text } from "@astryxdesign/core/Text"
import { stockLevel } from "@lab/shared/labels"
import { useStock } from "@lab/shared/useStock"
import { ArrowRight, Shirt, WashingMachine } from "lucide-react"
import { type ReactNode, useState } from "react"
import { hasRequiredRole } from "#/api/auth.utils"
import { LoadError, Loading, Page, Section } from "./parts"
import { useMe } from "./Shell"

function ReturnAction({
  title,
  href,
  icon,
}: {
  title: string
  href: string
  icon: ReactNode
}) {
  return (
    <ClickableCard label={title} href={href} padding={4} height="100%">
      <div className="flex h-full min-h-14 items-center gap-4">
        <span aria-hidden="true" className="[&>svg]:size-8">
          {icon}
        </span>
        <span className="min-w-0 flex-1 font-bold font-heading text-2xl leading-tight">
          {title}
        </span>
        <ArrowRight className="size-6 shrink-0" aria-hidden="true" />
      </div>
    </ClickableCard>
  )
}

/** PROPOSAL: "Ist meine Größe da?" answers the question before the walk. */
function SizeCheck() {
  const { poolTotals, isLoading, isError } = useStock()
  const [typeId, setTypeId] = useState<number>()
  const type =
    poolTotals.find((t) => t.typeId === typeId) ??
    poolTotals.find((t) => t.typeName.startsWith("Einsatzjacke")) ??
    poolTotals[0]

  if (isLoading) return <Loading />
  if (isError) {
    return <LoadError message="Übersicht konnte nicht geladen werden." />
  }
  if (!type) {
    return (
      <EmptyState
        title="Es sind noch keine Kleidungstypen vorhanden."
        actions={
          <Button
            label="Kleidungstypen öffnen"
            href="/clothing-management/types"
          />
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="max-w-md">
        <Selector
          label="Kleidungstyp"
          isLabelHidden
          options={poolTotals.map((t) => ({
            value: String(t.typeId),
            label: t.typeName,
          }))}
          value={String(type.typeId)}
          onChange={(value) => setTypeId(Number(value))}
          size="lg"
          width="100%"
        />
      </div>
      {type.sizes.length === 0 ? (
        <Text type="supporting">Keine Kleidungsstücke vorhanden.</Text>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-2">
          {type.sizes.map(({ size, count }) => {
            const level = stockLevel(count)
            return (
              <li
                key={size}
                className={`flex min-h-24 flex-col items-center justify-center rounded-lg border px-1 py-2 tabular-nums ${
                  level === "none"
                    ? "border-border-strong border-dashed text-secondary"
                    : level === "low"
                      ? "border-transparent bg-warning-muted"
                      : "border-border bg-surface"
                }`}
              >
                <span
                  className={`text-center font-bold font-heading leading-tight ${
                    size.length > 5 ? "text-xl" : "text-4xl"
                  }`}
                >
                  {size}
                </span>
                <span className="text-sm">
                  {level === "none"
                    ? "0 im Pool"
                    : level === "low"
                      ? `nur ${count} im Pool`
                      : `${count} im Pool`}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export function Dashboard() {
  const { firstName, roles } = useMe()
  const isKeeper = hasRequiredRole(roles, ["KLEIDERWART"])

  return (
    <Page>
      <div className="flex flex-col gap-1">
        <Text color="secondary">
          {firstName ? `Hallo ${firstName}` : "Hallo"}
        </Text>
        <Heading level={1}>Was möchtest du tun?</Heading>
      </div>

      <div className="-mt-3 grid gap-3 md:grid-cols-[3fr_2fr]">
        <ClickableCard
          label="Klamotten tauschen"
          href="/pool-clothing/checkout"
          padding={6}
          height="100%"
          className="border-transparent bg-(--lab-navy)"
        >
          <div className="flex h-full min-h-44 flex-col items-start justify-between gap-5 text-(--lab-on-navy)">
            <div className="flex flex-col gap-1">
              <span className="font-bold font-heading text-4xl leading-none">
                Klamotten tauschen
              </span>
              <span className="text-(--lab-on-navy-soft)">
                Frische Kleidung nehmen, getragene abgeben
              </span>
            </div>
            <span className="flex h-14 w-full items-center justify-center gap-3 rounded-md bg-(--lab-stripe) px-8 font-bold text-(--lab-navy) text-lg sm:w-auto">
              Starten
              <ArrowRight className="size-6" aria-hidden="true" />
            </span>
          </div>
        </ClickableCard>
        <div className="grid gap-3 md:grid-rows-2">
          <ReturnAction
            title="In die Wäsche geben"
            href="/pool-clothing/return?returnTarget=WAESCHE"
            icon={<WashingMachine />}
          />
          <ReturnAction
            title="Zurück in den Pool geben"
            href="/pool-clothing/return?returnTarget=POOL"
            icon={<Shirt />}
          />
        </div>
      </div>

      <Section title="Ist meine Größe da?">
        <SizeCheck />
      </Section>

      {isKeeper && (
        <div className="flex flex-col gap-2 border-border border-t pt-6 sm:flex-row">
          <Button
            label="Inventarisierung starten"
            href="/pool-clothing/inventory-reconciliation"
          />
          <Button label="Umlagerung starten" href="/pool-clothing/relocation" />
        </div>
      )}
    </Page>
  )
}
