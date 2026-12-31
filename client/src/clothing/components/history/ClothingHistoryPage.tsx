import MovementHistoryTable from "#/clothing/components/history/MovementHistoryTable"
import PageSection from "#/components/base/PageSection"
import RoleGuard from "#/components/base/RoleGuard"

export default function ClothingHistoryPage() {
  return (
    <RoleGuard allowedRoles={["KLEIDERWART"]}>
      <PageSection
        title="Historie"
        subtitle="Alle Standortwechsel, die seit Beginn der Aufzeichnung erfasst wurden."
      >
        <MovementHistoryTable />
      </PageSection>
    </RoleGuard>
  )
}
