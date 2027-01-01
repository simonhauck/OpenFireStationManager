import { Link } from "@astryxdesign/core/Link"
import { useLocation } from "@tanstack/react-router"
import { ChevronLeft } from "lucide-react"
import { parentPage } from "./parentPage"

/** One step up, e.g. from "Mitglied bearbeiten" to "Mitglieder". */
export default function ParentLink() {
  const { pathname } = useLocation()
  const parent = parentPage(pathname)

  if (parent === undefined) return null

  return (
    <nav aria-label="Übergeordnete Seite">
      <Link href={parent.href}>
        <span className="flex min-h-11 items-center">
          <ChevronLeft className="-ml-1 size-5 shrink-0" aria-hidden="true" />
          {parent.label}
        </span>
      </Link>
    </nav>
  )
}
