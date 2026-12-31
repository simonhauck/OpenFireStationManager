import { ClickableCard } from "@astryxdesign/core/ClickableCard"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { ArrowRight, Shirt, WashingMachine } from "lucide-react"
import type { ReactNode } from "react"
import { hasRequiredRole } from "#/api/auth.utils"
import { PoolStock } from "./PoolStock"
import { Page, Section } from "./parts"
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

/** Start and Pool in one page: the actions, then the stock without a click. */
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
          className="border-transparent bg-(--lab-bar)"
        >
          <div className="flex h-full min-h-44 flex-col items-start justify-between gap-5 text-(--lab-on-bar)">
            <div className="flex flex-col gap-1">
              <span className="font-bold font-heading text-4xl leading-none">
                Klamotten tauschen
              </span>
              <span className="text-(--lab-on-bar-soft)">
                Frische Kleidung nehmen, getragene abgeben
              </span>
            </div>
            <span className="flex h-14 w-full items-center justify-center gap-3 rounded-md bg-(--lab-stripe) px-8 font-bold text-(--lab-on-stripe) text-lg sm:w-auto">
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

      <Section title="Was ist da?">
        <PoolStock isKeeper={isKeeper} />
      </Section>
    </Page>
  )
}
