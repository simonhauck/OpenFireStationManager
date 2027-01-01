import {
  TopNav,
  TopNavHeading,
  TopNavItem,
  TopNavMenu,
} from "@astryxdesign/core/TopNav"
import { Flame } from "lucide-react"
import type { ReactNode } from "react"
import RenderIf from "#/components/base/RenderIf"
import { cn } from "#/lib/utils"
import AccountMenu from "./AccountMenu"
import BarScope from "./BarScope"
import GuestActions from "./GuestActions"
import type { Destination, NavigationLink } from "./navigation"

interface TopBarProps {
  isAuthenticated: boolean
  /** Phones show the destinations in the bottom bar instead. */
  hasDestinations: boolean
  current: Destination | undefined
  managementLinks: NavigationLink[]
}

export default function TopBar({
  isAuthenticated,
  hasDestinations,
  current,
  managementLinks,
}: TopBarProps) {
  return (
    <div className="bg-(--color-bar)">
      <BarScope>
        <div className="mx-auto w-full max-w-[1120px] sm:px-2">
          <TopNav
            label="Hauptnavigation"
            heading={
              <TopNavHeading
                logo={<Flame className="size-7 text-(--color-stripe)" />}
                heading="OpenFireStationManager"
                // Guests also have "Anmelden" here, which leaves less room.
                className={cn(!isAuthenticated && "max-sm:**:text-sm")}
                headingHref="/"
              />
            }
            startContent={
              <RenderIf when={hasDestinations}>
                <div className="ml-4 flex">
                  <MarkedDestination isCurrent={current === "start"}>
                    <TopNavItem
                      label="Start"
                      href="/dashboard"
                      isSelected={current === "start"}
                    />
                  </MarkedDestination>
                  <RenderIf when={managementLinks.length > 0}>
                    <MarkedDestination isCurrent={current === "management"}>
                      <TopNavMenu
                        label="Verwaltung"
                        items={managementLinks.map(
                          ({ title, href, icon: LinkIcon }) => ({
                            title,
                            href,
                            icon: <LinkIcon className="size-5" />,
                          }),
                        )}
                      />
                    </MarkedDestination>
                  </RenderIf>
                </div>
              </RenderIf>
            }
            endContent={
              <div className="flex h-16 items-center">
                {isAuthenticated ? <AccountMenu /> : <GuestActions />}
              </div>
            }
          />
        </div>
      </BarScope>
    </div>
  )
}

/** The yellow reflective stripe marks where you are, nothing else. */
function MarkedDestination({
  isCurrent,
  children,
}: {
  isCurrent: boolean
  children: ReactNode
}) {
  return (
    <div className="relative flex h-16 items-center">
      {children}
      <RenderIf when={isCurrent}>
        <span className="pointer-events-none absolute inset-x-2 bottom-0 h-1.5 bg-(--color-stripe)" />
      </RenderIf>
    </div>
  )
}
