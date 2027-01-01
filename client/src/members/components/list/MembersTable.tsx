import { pixel, proportional } from "@astryxdesign/core/Table"
import { Text } from "@astryxdesign/core/Text"
import { useMemo, useState } from "react"
import LocationName from "#/clothing/components/shared/LocationName"
import type { ClothingLocation } from "#/clothing/model/clothingLocations.ts"
import DataTable, { type DataColumn } from "#/components/base/DataTable"
import FormattedDate from "#/components/base/FormattedDate"
import PhoneRow from "#/components/base/PhoneRow"
import MemberActions from "#/members/components/list/MemberActions"
import MemberName from "#/members/components/shared/MemberName"
import type { Member } from "#/members/model/member.ts"
import { filterMembers } from "#/members/model/memberFilters.ts"

interface MembersTableProps {
  members: Member[]
  locationsByMember: Map<number, ClothingLocation[]>
}

type MemberRow = Member & { locations: ClothingLocation[] }

const COLUMNS: DataColumn<MemberRow>[] = [
  {
    key: "name",
    label: "Name",
    width: proportional(2, { minWidth: 180 }),
    isAlwaysVisible: true,
    compare: (a, b) => a.name.localeCompare(b.name, "de"),
    renderCell: (member) => (
      <span className="font-semibold hyphens-auto">
        <MemberName memberId={member.id} name={member.name} />
      </span>
    ),
  },
  {
    key: "locations",
    label: "Standorte",
    width: proportional(2, { minWidth: 150 }),
    compare: (a, b) => locationNames(a).localeCompare(locationNames(b), "de"),
    renderCell: (member) => <MemberLocations member={member} />,
  },
  {
    key: "createdAt",
    label: "Erstellt am",
    width: pixel(150),
    compare: (a, b) => a.metaData.createdAt.localeCompare(b.metaData.createdAt),
    renderCell: (member) => <FormattedDate value={member.metaData.createdAt} />,
  },
  {
    key: "actions",
    label: "Aktionen",
    width: pixel(72),
    align: "end",
    isAlwaysVisible: true,
    isLabelHidden: true,
    renderCell: (member) => (
      <MemberActions member={member} locations={member.locations} />
    ),
  },
]

export default function MembersTable({
  members,
  locationsByMember,
}: MembersTableProps) {
  const [searchTerm, setSearchTerm] = useState("")

  const rows = useMemo<MemberRow[]>(
    () =>
      filterMembers(members, locationsByMember, searchTerm).map((member) => ({
        ...member,
        locations: locationsByMember.get(member.id) ?? [],
      })),
    [locationsByMember, members, searchTerm],
  )

  return (
    <DataTable
      rows={rows}
      columns={COLUMNS}
      getRowId={(member) => member.id}
      renderPhoneRow={(member, isShown) => (
        <PhoneRow
          title={<MemberName memberId={member.id} name={member.name} />}
          details={[
            isShown("locations") && member.locations.length > 0 && (
              <MemberLocations member={member} />
            ),
            isShown("createdAt") && (
              <>
                Erstellt am <FormattedDate value={member.metaData.createdAt} />
              </>
            ),
          ]}
          trailing={
            <MemberActions member={member} locations={member.locations} />
          }
        />
      )}
      defaultSort={[{ sortKey: "createdAt", direction: "descending" }]}
      noun={{ singular: "Mitglied", plural: "Mitglieder" }}
      emptyStateTitle="Keine Mitglieder gefunden."
      search={{
        label: "Mitglieder suchen",
        value: searchTerm,
        onChange: setSearchTerm,
      }}
    />
  )
}

function locationNames(member: MemberRow) {
  return member.locations.map(({ name }) => name).join(", ")
}

function MemberLocations({ member }: { member: MemberRow }) {
  if (member.locations.length === 0) {
    return <Text type="supporting">–</Text>
  }

  return (
    <span className="flex flex-wrap gap-x-3">
      {member.locations.map((location) => (
        <LocationName
          key={location.id}
          locationId={location.id}
          name={location.name}
        />
      ))}
    </span>
  )
}
