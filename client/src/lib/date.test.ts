import { describe, expect, it } from "vitest"

import { formatDateTime } from "./date"

describe("formatDateTime", () => {
  it("shows the date and the time in the user's time zone", () => {
    const localTime = new Date(2026, 11, 14, 18, 42)

    expect(formatDateTime(localTime.toISOString())).toBe("14.12.2026, 18:42")
  })

  it("returns null for an invalid value", () => {
    expect(formatDateTime("not a date")).toBeNull()
  })
})
