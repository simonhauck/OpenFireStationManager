import { BottomSheet } from "@astryxdesign/core/BottomSheet"
import { Heading } from "@astryxdesign/core/Heading"
import { useLinkComponent } from "@astryxdesign/core/Link"
import { List, ListItem } from "@astryxdesign/core/List"
import { House, type LucideIcon, Wrench } from "lucide-react"
import { useState } from "react"
import RenderIf from "#/components/base/RenderIf"
import { cn } from "#/lib/utils"
import type { Destination, NavigationLink } from "./navigation"

interface BottomBarProps {
  current: Destination | undefined
  managementLinks: NavigationLink[]
}

/** The two main destinations within thumb reach on phones. */
export default function BottomBar({
  current,
  managementLinks,
}: BottomBarProps) {
  const LinkComponent = useLinkComponent()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <>
      <nav
        aria-label="Bereiche"
        className="border-border bg-surface fixed inset-x-0 bottom-0 z-20 grid auto-cols-fr grid-flow-col border-t pb-[env(safe-area-inset-bottom)]"
      >
        <LinkComponent
          href="/dashboard"
          className={entryClassName(current === "start")}
          aria-current={current === "start" ? "page" : undefined}
        >
          <EntryContent
            label="Start"
            icon={House}
            isCurrent={current === "start"}
          />
        </LinkComponent>
        <RenderIf when={managementLinks.length > 0}>
          <button
            type="button"
            className={entryClassName(current === "management")}
            aria-haspopup="dialog"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen(true)}
          >
            <EntryContent
              label="Verwaltung"
              icon={Wrench}
              isCurrent={current === "management"}
            />
          </button>
        </RenderIf>
      </nav>

      <BottomSheet
        isOpen={isMenuOpen}
        onOpenChange={setIsMenuOpen}
        label="Verwaltung"
        height="hug"
      >
        <div className="flex flex-col gap-2 pb-4">
          <Heading level={2}>Verwaltung</Heading>
          <List hasDividers>
            {managementLinks.map(({ title, href, icon: LinkIcon }) => (
              <ListItem
                key={href}
                label={title}
                href={href}
                onClick={() => setIsMenuOpen(false)}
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

function EntryContent({
  label,
  icon: EntryIcon,
  isCurrent,
}: {
  label: string
  icon: LucideIcon
  isCurrent: boolean
}) {
  return (
    <>
      <span
        className={cn(
          "absolute inset-x-5 top-0 h-1",
          isCurrent && "bg-accent-bg",
        )}
      />
      <EntryIcon className="size-6" aria-hidden="true" />
      <span className="text-sm">{label}</span>
    </>
  )
}
