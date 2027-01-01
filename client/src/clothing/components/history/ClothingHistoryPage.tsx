import HistoryFilterBar from "#/clothing/components/history/HistoryFilterBar"
import {
  type HistoryFilter,
  toMovementFilter,
} from "#/clothing/components/history/historyFilter"
import MovementHistoryTable from "#/clothing/components/history/MovementHistoryTable"
import PageSection from "#/components/base/PageSection"
import RoleGuard from "#/components/base/RoleGuard"

interface ClothingHistoryPageProps {
  filter: HistoryFilter
  onFilterChange: (changes: HistoryFilter) => void
}

export default function ClothingHistoryPage({
  filter,
  onFilterChange,
}: ClothingHistoryPageProps) {
  return (
    <RoleGuard allowedRoles={["KLEIDERWART"]}>
      <PageSection
        title="Historie"
        subtitle="Alle Standortwechsel für die Ausrüstung."
      >
        <div className="flex flex-col gap-4">
          <HistoryFilterBar filter={filter} onChange={onFilterChange} />
          <MovementHistoryTable filter={toMovementFilter(filter)} />
        </div>
      </PageSection>
    </RoleGuard>
  )
}
