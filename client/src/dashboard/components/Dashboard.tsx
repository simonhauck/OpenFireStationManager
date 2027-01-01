import { ClickableCard } from "@astryxdesign/core/ClickableCard"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import {
  ArrowRight,
  type LucideIcon,
  Shirt,
  WashingMachine,
} from "lucide-react"
import { useCurrentUser } from "#/api/useCurrentUser"
import PoolStock from "#/clothing/components/pool-klamotten/PoolStock"
import PageSubSection from "#/components/base/PageSubSection"

/** Start and pool in one page: the actions, then the stock without a click. */
export default function Dashboard() {
  const { firstName } = useCurrentUser()

  return (
    <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-8 px-4 py-6 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <Text color="secondary">
            {firstName ? `Hallo ${firstName}` : "Hallo"}
          </Text>
          <Heading level={1}>Was möchtest du tun?</Heading>
        </div>

        <div className="grid gap-3 md:grid-cols-[3fr_2fr]">
          <CheckoutAction />
          <div className="grid gap-3 md:grid-rows-2">
            <ReturnAction
              title="In die Wäsche geben"
              href="/pool-clothing/return?returnTarget=WAESCHE"
              icon={WashingMachine}
            />
            <ReturnAction
              title="Zurück in den Pool geben"
              href="/pool-clothing/return?returnTarget=POOL"
              icon={Shirt}
            />
          </div>
        </div>
      </div>

      <PageSubSection title="Was ist da?">
        <PoolStock />
      </PageSubSection>
    </div>
  )
}

function CheckoutAction() {
  return (
    <ClickableCard
      label="Klamotten tauschen"
      href="/pool-clothing/checkout"
      padding={6}
      height="100%"
      className="border-transparent bg-(--color-bar)"
    >
      <div className="flex h-full min-h-44 flex-col items-start justify-between gap-5 text-(--color-on-bar)">
        <div className="flex flex-col gap-1">
          <span className="font-heading text-4xl leading-none font-bold">
            Klamotten tauschen
          </span>
          <span className="text-(--color-on-bar-soft)">
            Frische Kleidung nehmen, getragene abgeben
          </span>
        </div>
        <span className="flex h-14 w-full items-center justify-center gap-3 rounded-md bg-(--color-stripe) px-8 text-lg font-bold text-(--color-on-stripe) sm:w-auto">
          Starten
          <ArrowRight className="size-6" aria-hidden="true" />
        </span>
      </div>
    </ClickableCard>
  )
}

interface ReturnActionProps {
  title: string
  href: string
  icon: LucideIcon
}

function ReturnAction({ title, href, icon: ActionIcon }: ReturnActionProps) {
  return (
    <ClickableCard label={title} href={href} padding={4} height="100%">
      <div className="flex h-full min-h-14 items-center gap-4">
        <ActionIcon className="size-8 shrink-0" aria-hidden="true" />
        <span className="font-heading min-w-0 flex-1 text-2xl leading-tight font-bold">
          {title}
        </span>
        <ArrowRight className="size-6 shrink-0" aria-hidden="true" />
      </div>
    </ClickableCard>
  )
}
