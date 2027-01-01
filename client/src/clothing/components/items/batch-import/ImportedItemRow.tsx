import SizeMark from "#/clothing/components/shared/SizeMark"
import type { CreateOrUpdateClothingItemRequest } from "#/clothing/model/clothingItems"
import PhoneRow from "#/components/base/PhoneRow"

interface ImportedItemRowProps {
  item: Pick<
    CreateOrUpdateClothingItemRequest,
    "size" | "barcode" | "manufacturerBarcode"
  >
  typeName: string
}

export default function ImportedItemRow({
  item,
  typeName,
}: ImportedItemRowProps) {
  const { size, barcode, manufacturerBarcode } = item

  return (
    <PhoneRow
      leading={<SizeMark size={size} />}
      title={typeName}
      details={[
        barcode ? `Barcode ${barcode}` : "Ohne Barcode",
        manufacturerBarcode && `Hersteller-Barcode ${manufacturerBarcode}`,
      ]}
    />
  )
}
