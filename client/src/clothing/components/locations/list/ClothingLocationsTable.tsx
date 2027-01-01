import { Badge } from "@astryxdesign/core/Badge"
import { pixel, proportional } from "@astryxdesign/core/Table"
import { useMemo, useState } from "react"
import DeleteClothingLocationDialog from "#/clothing/components/locations/shared/DeleteClothingLocationDialog"
import { LOCATION_TYPE_LABELS } from "#/clothing/components/shared/clothingLocationLabel"
import LocationName from "#/clothing/components/shared/LocationName"
import type { ClothingLocation } from "#/clothing/service/clothingLocationsQueries"
import DataTable, { type DataColumn } from "#/components/base/DataTable"
import FormattedDate from "#/components/base/FormattedDate"
import PhoneRow from "#/components/base/PhoneRow"
import RowMenu from "#/components/base/RowMenu"
import { matchesSearch } from "#/lib/searchTerms"
import MemberName from "#/members/components/shared/MemberName"
import { useMemberNameLookup } from "#/members/service/memberQueries"

type ClothingLocationRow = ClothingLocation & {
  memberName?: string
}

const byText = (a = "", b = "") => a.localeCompare(b, "de", { numeric: true })

const COLUMNS: DataColumn<ClothingLocationRow>[] = [
  {
    key: "name",
    label: "Ort",
    width: proportional(3, { minWidth: 160 }),
    isAlwaysVisible: true,
    compare: (a, b) => byText(a.name, b.name),
    renderCell: (location) => (
      <span className="font-semibold hyphens-auto">
        <LocationName locationId={location.id} name={location.name} />
      </span>
    ),
  },
  {
    key: "member",
    label: "Mitglied",
    width: proportional(3, { minWidth: 150 }),
    compare: (a, b) => byText(a.memberName, b.memberName),
    renderCell: (location) => (
      <MemberName memberId={location.memberId} name={location.memberName} />
    ),
  },
  {
    key: "type",
    label: "Typ",
    width: pixel(190),
    compare: (a, b) =>
      byText(LOCATION_TYPE_LABELS[a.type], LOCATION_TYPE_LABELS[b.type]),
    renderCell: (location) => <LocationType location={location} />,
  },
  {
    key: "comment",
    label: "Kommentar",
    width: proportional(2.5, { minWidth: 120 }),
    compare: (a, b) => byText(a.comment, b.comment),
    renderCell: (location) => location.comment || "–",
  },
  {
    key: "onlyVisibleForKleiderwart",
    label: "Nur Kleiderwart",
    width: pixel(160),
    isHiddenByDefault: true,
    compare: (a, b) =>
      Number(a.onlyVisibleForKleiderwart) - Number(b.onlyVisibleForKleiderwart),
    renderCell: (location) =>
      location.onlyVisibleForKleiderwart ? "Ja" : "Nein",
  },
  {
    key: "createdAt",
    label: "Erstellt am",
    width: pixel(150),
    isHiddenByDefault: true,
    compare: (a, b) => a.metaData.createdAt.localeCompare(b.metaData.createdAt),
    renderCell: (location) => (
      <FormattedDate value={location.metaData.createdAt} />
    ),
  },
  {
    key: "id",
    label: "ID",
    width: pixel(88),
    align: "end",
    isHiddenByDefault: true,
    compare: (a, b) => a.id - b.id,
    renderCell: (location) => (
      <span className="tabular-nums">{location.id}</span>
    ),
  },
  {
    key: "actions",
    label: "Aktionen",
    width: pixel(72),
    align: "end",
    isAlwaysVisible: true,
    isLabelHidden: true,
    renderCell: (location) => <ClothingLocationActions location={location} />,
  },
]

export default function ClothingLocationsTable({
  locations,
}: {
  locations: ClothingLocation[]
}) {
  const [searchTerm, setSearchTerm] = useState("")
  const lookupMemberName = useMemberNameLookup()

  const rows = useMemo<ClothingLocationRow[]>(
    () =>
      locations
        .map((location) => ({
          ...location,
          memberName: lookupMemberName(location.memberId),
        }))
        .filter((location) =>
          matchesSearch(searchTerm, [
            String(location.id),
            location.name,
            location.memberName,
            LOCATION_TYPE_LABELS[location.type],
            location.comment,
            location.onlyVisibleForKleiderwart ? "Ja" : "Nein",
          ]),
        ),
    [locations, lookupMemberName, searchTerm],
  )

  return (
    <DataTable
      rows={rows}
      columns={COLUMNS}
      getRowId={(location) => location.id}
      renderPhoneRow={(location, isShown) => (
        <ClothingLocationPhoneRow location={location} isShown={isShown} />
      )}
      defaultSort={[{ sortKey: "id", direction: "descending" }]}
      noun={{ singular: "Standort", plural: "Standorte" }}
      emptyStateTitle="Keine Standorte gefunden."
      search={{
        label: "Standorte suchen",
        value: searchTerm,
        onChange: setSearchTerm,
      }}
    />
  )
}

interface ClothingLocationPhoneRowProps {
  location: ClothingLocationRow
  isShown: (columnKey: string) => boolean
}

function ClothingLocationPhoneRow({
  location,
  isShown,
}: ClothingLocationPhoneRowProps) {
  return (
    <PhoneRow
      title={<LocationName locationId={location.id} name={location.name} />}
      details={[
        isShown("type") && LOCATION_TYPE_LABELS[location.type],
        isShown("member") && location.memberName !== undefined && (
          <MemberName memberId={location.memberId} name={location.memberName} />
        ),
        isShown("comment") && location.comment,
        isShown("onlyVisibleForKleiderwart") &&
          location.onlyVisibleForKleiderwart &&
          "Nur für den Kleiderwart sichtbar",
        isShown("createdAt") && (
          <>
            Erstellt am <FormattedDate value={location.metaData.createdAt} />
          </>
        ),
        isShown("id") && `ID ${location.id}`,
      ]}
      trailing={<ClothingLocationActions location={location} />}
    />
  )
}

function LocationType({ location }: { location: ClothingLocation }) {
  return <Badge label={LOCATION_TYPE_LABELS[location.type]} variant="neutral" />
}

function ClothingLocationActions({ location }: { location: ClothingLocation }) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  return (
    <>
      <RowMenu
        subject={`Standort ${location.name}`}
        editHref={`/clothing-management/locations/${location.id}/edit`}
        onDelete={() => setIsDeleteDialogOpen(true)}
      />
      <DeleteClothingLocationDialog
        location={location}
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      />
    </>
  )
}
