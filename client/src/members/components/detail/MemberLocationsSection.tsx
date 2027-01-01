import { Text } from "@astryxdesign/core/Text"
import LocationName from "#/clothing/components/shared/LocationName"
import type { ClothingLocation } from "#/clothing/model/clothingLocations.ts"
import PageSubSection from "#/components/base/PageSubSection"
import PhoneRow from "#/components/base/PhoneRow"
import RenderIf from "#/components/base/RenderIf"
import Sheet from "#/components/base/Sheet"

interface MemberLocationsSectionProps {
  locations: ClothingLocation[]
}

export default function MemberLocationsSection({
  locations,
}: MemberLocationsSectionProps) {
  return (
    <PageSubSection title="Standorte">
      <RenderIf when={locations.length === 0}>
        <Text color="secondary" as="p">
          Keine Standorte zugewiesen.
        </Text>
      </RenderIf>

      <RenderIf when={locations.length > 0}>
        <Sheet>
          {locations.map((location) => (
            <PhoneRow
              key={location.id}
              title={
                <LocationName locationId={location.id} name={location.name} />
              }
              details={[location.comment]}
            />
          ))}
        </Sheet>
      </RenderIf>
    </PageSubSection>
  )
}
