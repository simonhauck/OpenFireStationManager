import {
  TopNav,
  TopNavHeading,
  TopNavItem,
  TopNavMenu,
} from "@astryxdesign/core/TopNav"
import { Flame } from "lucide-react"
import type { ReactNode } from "react"
import RenderIf from "#/components/base/RenderIf"
import AccountMenu from "./AccountMenu"
import BarScope from "./BarScope"
import GuestActions from "./GuestActions"
import type { Destination, NavigationDestination } from "./navigation"
import ThemeSwitch from "./ThemeSwitch"

interface TopBarProps {
  isAuthenticated: boolean
  /** Phones show the destinations in the bottom bar instead. */
  hasDestinations: boolean
  current: Destination | undefined
  destinations: NavigationDestination[]
}

export default function TopBar({
  isAuthenticated,
  hasDestinations,
  current,
  destinations,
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
                // Leaves room for the actions on the right.
                className="max-sm:**:text-sm"
                headingHref="/"
              />
            }
            startContent={
              <RenderIf when={hasDestinations}>
                <div className="ml-4 flex">
                  {destinations.map((destination) => (
                    <MarkedDestination
                      key={destination.id}
                      isCurrent={destination.id === current}
                    >
                      <DestinationEntry
                        destination={destination}
                        isCurrent={destination.id === current}
                      />
                    </MarkedDestination>
                  ))}
                </div>
              </RenderIf>
            }
            endContent={
              <div className="flex h-16 items-center">
                <RenderIf when={isAuthenticated}>
                  <div className="flex items-center gap-1">
                    <ThemeSwitch />
                    <AccountMenu />
                  </div>
                </RenderIf>
                <RenderIf when={!isAuthenticated}>
                  <GuestActions />
                </RenderIf>
              </div>
            }
          />
        </div>
      </BarScope>
    </div>
  )
}

function DestinationEntry({
  destination,
  isCurrent,
}: {
  destination: NavigationDestination
  isCurrent: boolean
}) {
  if (destination.links === undefined) {
    return (
      <TopNavItem
        label={destination.title}
        href={destination.href}
        isSelected={isCurrent}
      />
    )
  }
  return (
    <TopNavMenu
      label={destination.title}
      items={destination.links.map(({ title, href, icon: LinkIcon }) => ({
        title,
        href,
        icon: <LinkIcon className="size-5" />,
      }))}
    />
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
