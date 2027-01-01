import { DropdownMenu } from "@astryxdesign/core/DropdownMenu"
import { Plus } from "lucide-react"

type CreateWithImportButtonProps = {
  label: string
  createTo: string
  importTo: string
}

export default function CreateWithImportButton({
  label,
  createTo,
  importTo,
}: CreateWithImportButtonProps) {
  return (
    <DropdownMenu
      button={{
        label,
        icon: <Plus className="size-5" />,
        variant: "primary",
        size: "lg",
      }}
      alignment="end"
      items={[
        {
          label: "Einzeln erstellen",
          href: createTo,
        },
        {
          label: "Massenimport",
          href: importTo,
        },
      ]}
    />
  )
}
