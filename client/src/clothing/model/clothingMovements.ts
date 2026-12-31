import type { components, operations } from "#/api/schema"

export type ClothingMovement = components["schemas"]["ClothingMovementEntry"]

export type ClothingMovementPage = components["schemas"]["ClothingMovementPage"]

export type MovementLocation = components["schemas"]["MovementLocation"]

export type MovementReason = ClothingMovement["reason"]

export type ListClothingMovementsParams = NonNullable<
  operations["listClothingMovements"]["parameters"]["query"]
>

export type MovementFilter = Omit<ListClothingMovementsParams, "page" | "size">
