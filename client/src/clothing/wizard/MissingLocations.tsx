import { Button } from "@astryxdesign/core/Button"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import RoleGuard from "#/components/base/RoleGuard"

/** Shown when a step can't offer a location; only a Kleiderwart can add one. */
export default function MissingLocations({ title }: { title: string }) {
  return (
    <EmptyState
      title={title}
      actions={
        <RoleGuard allowedRoles={["KLEIDERWART"]} hideChildComponent>
          <Button
            label="Standorte öffnen"
            href="/clothing-management/locations"
          />
        </RoleGuard>
      }
    />
  )
}
