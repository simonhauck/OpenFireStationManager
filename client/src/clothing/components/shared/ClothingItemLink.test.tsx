/** @vitest-environment jsdom */
import { cleanup, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"

import {
  createTestQueryClient,
  renderWithQueryClient,
} from "#/test/renderWithQueryClient"
import ClothingItemLink from "./ClothingItemLink"

afterEach(cleanup)

describe("ClothingItemLink", () => {
  it("links to the item detail page", () => {
    renderWithQueryClient(
      createTestQueryClient(),
      <ClothingItemLink clothingItemId={42}>Einsatzjacke</ClothingItemLink>,
    )

    expect(
      screen.getByRole("link", { name: "Einsatzjacke" }).getAttribute("href"),
    ).toBe("/clothing-management/items/42")
  })
})
