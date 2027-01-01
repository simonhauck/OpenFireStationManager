import { MoreMenu } from "@astryxdesign/core/MoreMenu"
import { Pencil, Trash2 } from "lucide-react"

interface RowMenuProps {
  /** What the actions apply to, e.g. "Standort Spind 07". */
  subject: string
  editHref: string
  onDelete: () => void
}

/** The actions of one list entry, out of the way until they are needed. */
export default function RowMenu({ subject, editHref, onDelete }: RowMenuProps) {
  return (
    <MoreMenu
      label={`Aktionen für ${subject}`}
      alignment="end"
      items={[
        {
          label: "Bearbeiten",
          icon: <Pencil className="size-4" />,
          href: editHref,
        },
        {
          label: "Löschen",
          icon: <Trash2 className="size-4" />,
          onClick: onDelete,
        },
      ]}
    />
  )
}
