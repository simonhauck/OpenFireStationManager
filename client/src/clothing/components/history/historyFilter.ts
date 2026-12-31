import type { ISODateString } from "@astryxdesign/core/Calendar"

import { MOVEMENT_REASON_LABELS } from "#/clothing/components/history/movementLabels"
import type {
  MovementFilter,
  MovementReason,
} from "#/clothing/model/clothingMovements"

/** Filters as the user sets them and as the URL holds them. */
export interface HistoryFilter {
  q?: string
  reason?: MovementReason
  locationId?: number
  /** First day, `YYYY-MM-DD`. */
  from?: ISODateString
  /** Last day, inclusive, `YYYY-MM-DD`. */
  to?: ISODateString
}

/** Reads the filters from the URL and drops everything that is not valid. */
export function parseHistoryFilter(
  search: Record<string, unknown>,
): HistoryFilter {
  const locationId = Number(search.locationId)

  return withoutUndefined({
    // The router parses a purely numeric term, such as a barcode, as a number.
    q: String(search.q ?? "") || undefined,
    reason: isMovementReason(search.reason) ? search.reason : undefined,
    locationId:
      Number.isInteger(locationId) && locationId > 0 ? locationId : undefined,
    from: isCalendarDay(search.from) ? search.from : undefined,
    to: isCalendarDay(search.to) ? search.to : undefined,
  })
}

/** Translates calendar days into instants in the user's time zone. */
export function toMovementFilter(filter: HistoryFilter): MovementFilter {
  return withoutUndefined({
    q: filter.q,
    reason: filter.reason,
    locationId: filter.locationId,
    from: filter.from && startOfDay(filter.from),
    to: filter.to && startOfDay(filter.to, 1),
  })
}

function startOfDay(day: string, addDays = 0): string {
  const [year, month, date] = day.split("-").map(Number)
  return new Date(year, month - 1, date + addDays).toISOString()
}

function isMovementReason(value: unknown): value is MovementReason {
  return (
    typeof value === "string" && Object.hasOwn(MOVEMENT_REASON_LABELS, value)
  )
}

function isCalendarDay(value: unknown): value is ISODateString {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

function withoutUndefined<T extends object>(values: T): T {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== undefined),
  ) as T
}
