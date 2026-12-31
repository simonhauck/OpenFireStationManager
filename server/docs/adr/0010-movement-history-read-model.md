
# ADR-0010: Movement history read model with server-side pagination

**Status:** Accepted
**Date:** 2026-12-31

## Context

[ADR-0001](0001-clothing-movement-log.md) introduced the movement log, but nothing read it. The history view (#476) needs the log across all garments, for one garment, and for one location.

All existing lists return every row, and the client paginates in the browser ([client ADR-0008](../../../client/docs/adr/0008-client-side-pagination-for-list-tables.md)). That works because those lists are bounded by the inventory. The movement log is not: it grows with every move and is never pruned.

## Decision

- **One endpoint for all views:** `GET /api/clothing/movements`. The views differ only in their filters: `itemId`, `locationId` (matches source and target), `reason`, `q`, `from` and `to`. All of them can be combined.
- **The period is given as instants** and is half-open (`from` inclusive, `to` exclusive). The server does not know the time zone of the user, so the client translates calendar days.
- **Pagination on the server** with `page` (starting at 1, as the user interface shows it) and `size` (default 25). Larger sizes than 100 are reduced to 100 instead of rejected, like `limit` in `searchClothingItems`. The response carries `items`, `page`, the applied `size`, and `totalItems`.
- **Sorted by `id` descending.** In an append-only log this equals time order, and unlike the timestamp it is unique, so rows never swap between pages.
- **Explicit SQL** in `ClothingMovementLogRepository` with a row mapper, as in [ADR-0006](0006-resolved-clothing-item-view.md). `MovementService` and `ClothingMovementRepository` remain the write side.
- **Snapshots for locations, current values for the garment.** Names and owners come from the movement itself. Type, size and barcodes are joined, because their history is not recorded.
- **Owners are sent as `memberId`**, and the client resolves the name ([ADR-0007](0007-member-separate-from-user-account.md)).
- **`KLEIDERWART` only.** The log links people, lockers and times, and `USER` accounts run on shared tablets.

### Time zones

The log is the first place that shows a time of day, which exposed a bug: `ZonedDateTimeToTimestampConverter` dropped the offset, so a JVM outside UTC stored shifted instants, and only the matching read converter undid the shift. Plain SQL reads did not. Both converters now work on the instant. Installations running on UTC, which includes the published container image, are unaffected. Rows written by a JVM in another time zone keep their shift.

## Consequences

- A page can shift by the number of new movements while someone browses. That is acceptable for a log and simpler than a cursor, which could not offer page numbers.
- Each request also counts the matching rows. At the expected size, tens of thousands of rows, this is negligible.
- This is the first paginated endpoint. Later ones should use the same parameters and response shape.

## Alternatives rejected

- **Paginate in the browser** as in client ADR-0008. The response would grow without limit.
- **Cursor pagination.** Stable under inserts, but offers neither page numbers nor a total, and Astryx's table pagination expects both.
- **One endpoint per view** (`/items/{id}/movements`, `/locations/{id}/movements`). Three operations with the same response for what is one filter each.
