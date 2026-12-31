export const queryKeys = {
  users: () => ["users"] as const,
  user: (id: number) => ["users", id] as const,
  members: () => ["members"] as const,
  member: (id: number) => ["members", id] as const,
  clothingTypes: () => ["clothing", "types"] as const,
  clothingType: (id: number) => ["clothing", "types", id] as const,
  clothingTypeImages: (typeId: number) =>
    ["clothing", "types", typeId, "images"] as const,
  barcodeImages: () => ["clothing", "barcode-images"] as const,
  clothingItems: () => ["clothing", "items"] as const,
  clothingItem: (id: number) => ["clothing", "items", id] as const,
  /** Below `clothingItems`, so everything that moves items refreshes it too. */
  clothingMovements: (params: object) =>
    ["clothing", "items", "movements", params] as const,
  clothingOverview: () => ["clothing", "items", "overview"] as const,
  clothingTypeSizeSummary: () => ["clothing", "items", "summary"] as const,
  clothingLocations: () => ["clothing", "locations"] as const,
  clothingLocation: (id: number) => ["clothing", "locations", id] as const,
  clothingLocationItems: (id: number) =>
    ["clothing", "locations", id, "items"] as const,
  me: () => ["auth", "me"] as const,
  privacyPolicy: () => ["admin", "privacy-policy"] as const,
  impressum: () => ["legal", "impressum"] as const,
}
