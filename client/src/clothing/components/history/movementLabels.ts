import type {
  ClothingMovement,
  MovementReason,
} from "#/clothing/model/clothingMovements"

export const MOVEMENT_REASON_LABELS: Record<MovementReason, string> = {
  CHECKOUT: "Ausgabe",
  RETURN: "Rückgabe",
  RELOCATION: "Umlagerung",
  INVENTORY_RECONCILIATION: "Inventarisierung",
  MANUAL_CORRECTION: "Manuelle Korrektur",
  INITIAL_PLACEMENT: "Erstzuordnung",
  LOCATION_DELETED: "Standort gelöscht",
}

/** For example `Einsatzjacke · 52 · 100234`. */
export function formatMovedItemLabel(item: ClothingMovement["item"]): string {
  return [item.typeName, item.size, item.barcode ?? item.manufacturerBarcode]
    .filter(Boolean)
    .join(" · ")
}
