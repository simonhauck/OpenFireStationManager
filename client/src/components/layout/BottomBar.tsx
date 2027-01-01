import { BottomSheet } from "@astryxdesign/core/BottomSheet"
import { Heading } from "@astryxdesign/core/Heading"
import { useLinkComponent } from "@astryxdesign/core/Link"
import { List, ListItem } from "@astryxdesign/core/List"
import type { LucideIcon } from "lucide-react"
import { useState } from "react"
import { cn } from "#/lib/utils"
import type {
  Destination,
  NavigationDestination,
  NavigationLink,
} from "./navigation"

interface BottomBarProps {
  current: Destination | undefined
  destinations: NavigationDestination[]
}

/** The main destinations within thumb reach on phones. */
export default function BottomBar({ current, destinations }: BottomBarProps) {
  return (
    <nav
      aria-label="Bereiche"
      className="border-border bg-surface fixed inset-x-0 bottom-0 z-20 grid auto-cols-fr grid-flow-col border-t pb-[env(safe-area-inset-bottom)]"
    >
      {destinations.map((destination) => (
        <Entry
          key={destination.id}
          destination={destination}
          isCurrent={destination.id === current}
        />
      ))}
    </nav>
  )
}

function Entry({
  destination: { title, icon, href, links },
  isCurrent,
}: {
  destination: NavigationDestination
  isCurrent: boolean
}) {
  const entry = { title, icon, isCurrent }

  if (links === undefined) return <LinkEntry {...entry} href={href} />
  return <MenuEntry {...entry} links={links} />
}

interface EntryProps {
  title: string
  icon: LucideIcon
  isCurrent: boolean
}

function LinkEntry({ href, ...entry }: EntryProps & { href: string }) {
  const LinkComponent = useLinkComponent()

  return (
    <LinkComponent
      href={href}
      className={entryClassName(entry.isCurrent)}
      aria-current={entry.isCurrent ? "page" : undefined}
    >
      <EntryContent {...entry} />
    </LinkComponent>
  )
}

function MenuEntry({
  links,
  ...entry
}: EntryProps & { links: NavigationLink[] }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        className={entryClassName(entry.isCurrent)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
      >
        <EntryContent {...entry} />
      </button>
      <BottomSheet
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        label={entry.title}
        height="hug"
      >
        <div className="flex flex-col gap-2 pb-4">
          <Heading level={2}>{entry.title}</Heading>
          <List hasDividers>
            {links.map(({ title, href, icon: LinkIcon }) => (
              <ListItem
                key={href}
                label={title}
                href={href}
                onClick={() => setIsOpen(false)}
                startContent={<LinkIcon className="size-5" />}
              />
            ))}
          </List>
        </div>
      </BottomSheet>
    </>
  )
}

function entryClassName(isCurrent: boolean) {
  return cn(
    "relative flex min-h-16 cursor-pointer flex-col items-center justify-center gap-0.5 no-underline",
    isCurrent ? "text-primary font-bold" : "text-secondary",
  )
}

function EntryContent({ title, icon: EntryIcon, isCurrent }: EntryProps) {
  return (
    <>
      <span
        className={cn(
          "absolute inset-x-5 top-0 h-1",
          isCurrent && "bg-accent-bg",
        )}
      />
      <EntryIcon className="size-6" aria-hidden="true" />
      <span className="text-sm">{title}</span>
    </>
  )
}
