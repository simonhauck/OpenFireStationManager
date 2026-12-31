import { Banner } from "@astryxdesign/core/Banner"
import { Button } from "@astryxdesign/core/Button"
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu"
import { Heading } from "@astryxdesign/core/Heading"
import { useMediaQuery } from "@astryxdesign/core/hooks"
import { Skeleton } from "@astryxdesign/core/Skeleton"
import { Text } from "@astryxdesign/core/Text"
import { labNavigate } from "@lab/frame/labStore"
import { useQuery } from "@tanstack/react-query"
import type { ReactNode } from "react"
import { meQuery } from "#/api/auth.queries"
import { hasRequiredRole } from "#/api/auth.utils"

/** phone: stacked. tablet: drawer navigation, two columns. desktop: console. */
export function useLayout(): "phone" | "tablet" | "desktop" {
  const isTablet = useMediaQuery("(min-width: 768px)")
  const isDesktop = useMediaQuery("(min-width: 1200px)")
  if (isDesktop) return "desktop"
  return isTablet ? "tablet" : "phone"
}

export function useIsKleiderwart(): boolean {
  const { data } = useQuery(meQuery())
  return hasRequiredRole(data?.user?.roles ?? [], ["KLEIDERWART"])
}

/** One compact line: title, meta text, actions on the right. */
export function PageHeader({
  title,
  meta,
  actions,
}: {
  title: string
  meta?: ReactNode
  actions?: ReactNode
}) {
  return (
    <header className="flex min-h-13 shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-border bg-(--color-background-surface) px-3 py-2 md:px-4">
      <Heading level={2} accessibilityLevel={1}>
        {title}
      </Heading>
      {meta && (
        <Text type="supporting" hasTabularNumbers>
          {meta}
        </Text>
      )}
      {actions && (
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2 max-md:has-[>.grid]:w-full">
          {actions}
        </div>
      )}
    </header>
  )
}

/** A flat white block with a hairline border; never nested. */
export function Panel({
  title,
  aside,
  children,
  className = "",
}: {
  title?: string
  aside?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={`min-w-0 overflow-hidden rounded-md border border-border bg-(--color-background-surface) ${className}`}
    >
      {title && (
        <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-3 border-b border-border px-3 py-1.5">
          <Heading level={3}>{title}</Heading>
          {aside}
        </div>
      )}
      {children}
    </section>
  )
}

export function Loading() {
  return (
    <div className="flex flex-col gap-2 p-4">
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <Skeleton key={index} index={index} height={28} />
      ))}
    </div>
  )
}

export function LoadError({ message }: { message: string }) {
  return (
    <div className="p-4">
      <Banner status="error" title={message} />
    </div>
  )
}

export const EVERYDAY_ACTIONS = [
  { label: "Klamotten tauschen", href: "/pool-clothing/checkout" },
  {
    label: "In die Wäsche geben",
    href: "/pool-clothing/return?returnTarget=WAESCHE",
  },
  {
    label: "Zurück in den Pool",
    href: "/pool-clothing/return?returnTarget=POOL",
  },
] as const

export const KLEIDERWART_ACTIONS = [
  {
    label: "Inventarisierung starten",
    href: "/pool-clothing/inventory-reconciliation",
  },
  { label: "Umlagerung starten", href: "/pool-clothing/relocation" },
] as const

/** Buttons on a wide screen; below that the primary plus a menu. */
export function ActionBar({ withStocktaking = false }) {
  const layout = useLayout()
  const isKleiderwart = useIsKleiderwart()
  const [primary, ...returns] = EVERYDAY_ACTIONS
  const stocktaking =
    withStocktaking && isKleiderwart ? KLEIDERWART_ACTIONS : []
  const primaryButton = (
    <Button label={primary.label} variant="primary" href={primary.href} />
  )
  if (layout !== "desktop") {
    return (
      <>
        {primaryButton}
        <DropdownMenu
          alignment="end"
          button={{ label: "Weitere Aktionen" }}
          items={[...returns, ...stocktaking].map((action) => ({
            label: action.label,
            onClick: () => labNavigate(action.href),
          }))}
        />
      </>
    )
  }
  return (
    <>
      {stocktaking.map((action) => (
        <Button
          key={action.href}
          label={action.label}
          variant="ghost"
          href={action.href}
        />
      ))}
      {returns.map((action) => (
        <Button key={action.href} label={action.label} href={action.href} />
      ))}
      {primaryButton}
    </>
  )
}
