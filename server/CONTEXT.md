
# Server Glossary

Domain language for the Spring Boot / Kotlin backend.

## Terms

### ClothingLocation

A physical place where clothing items can be stored. Every `ClothingItem` has at most one `locationId` (nullable). Locations have a `name` (required) and an optional `comment` for additional context (e.g. the assigned person's name). Locations are categorised by their `type`:

- **POOL** — shared stock that firefighters can take items *from*. Shown on the dashboard.
- **WAESCHE** — laundry. Items can be returned *to* it but never taken *from* it. Shown on the dashboard.
- **PERSONAL** — assigned to one individual (e.g. "Locker 1"). Not currently linked to a login; a link may be added later. Hidden from the dashboard.
- **OTHER** — anything else (storage, lost & found, archive). Invisible to checkout and to the dashboard.

The `type` replaces the older `shouldBeShownOnDashboard` boolean: dashboard visibility is now derived from type (POOL + WAESCHE).

`onlyVisibleForKleiderwart` remains and is orthogonal to type — any location can be restricted to the Kleiderwart role.

### Kleiderwart

The clothing officer role (`UserRole.KLEIDERWART`). Manages clothing types, items, and locations. Distinct from `ADMIN`, which implies it.

### Barcode

The code the station assigns to a `ClothingItem` and applies to it as its label. Optional; at most one per item. A barcode value is unique across all items — it never repeats as another item's `Barcode` or `Hersteller-Barcode`. Either kind resolves its item when scanned. German UI label: "Barcode".

### Hersteller-Barcode

The barcode the manufacturer or supplier prints on the garment itself. Optional; at most one per item. Exists so users can scan whichever barcode they find first without hunting for the station's label. German UI label: "Hersteller-Barcode".

### BarcodeImage

An image attached to a `ClothingType` showing where on that garment its barcode is located, so scanning users can find it. A type has zero to many; they are upload-ordered and carry no captions. Upload and delete are part of managing a type (Kleiderwart), and every scanner flow shows all of them grouped by type. Deleting a type deletes its `BarcodeImage`s. German UI label: "Barcode-Bilder".

### ClothingItemResolver

Owns all read access to `resolved_clothing_item_view`, a PostgreSQL view that left-joins `clothing_items`, `clothing_locations`, and `clothing_types` into a single denormalised row per item. Queried via `JdbcTemplate` + custom `RowMapper` that hydrates the nested `ResolvedClothingItem` DTO. Four methods: `resolveOne(id)`, `resolveAll()`, `resolveByBarcode(barcode)`, `resolveByLocation(locationId)`. See ADR-0006.

Note that `ClothingLocation` is hydrated in two places — from its own table by Spring Data JDBC, and from this view by the resolver's row mapper. Any field added to the entity must be added to both, or locations embedded in a `ResolvedClothingItem` silently come back with that field null.

### ClothingMovement

An append-only record of an item changing its location, including being placed for the first time and losing its location. One row per item per move; a move to the location the item is already at is not recorded. Movements created by the same batch operation share a `batchId`. Reasons:

- `CHECKOUT` — taken to a PERSONAL location
- `RETURN` — returned to a WAESCHE or POOL location
- `RELOCATION` — Kleiderwart bulk move to any location type
- `INVENTORY_RECONCILIATION` — found at or missing from a checked location
- `MANUAL_CORRECTION` — location changed or cleared in the item form
- `INITIAL_PLACEMENT` — item without a location was given one, on creation or later
- `LOCATION_DELETED` — the item's location was deleted

Each side (from, to) stores the location's name and owner (`Member`) as they were at the time. No name means "Kein Standort"; a name without a location id means the location has been deleted since. Only `MovementService` creates movements; `GET /api/clothing/movements` (Kleiderwart only, paginated) reads them, see ADR-0010. German UI label for the log: "Historie". See ADR-0001.

### Checkout

A user-facing action that produces one or more `ClothingMovement` rows in a single batch and atomic transaction via `POST /api/clothing/checkouts`. The Checkout itself is not a persisted aggregate — it is the API operation that writes the movements.

Three flows use this endpoint:

1. **Tauschen (exchange):** Take items from any location to a PERSONAL target, optionally return items from PERSONAL locations to a WAESCHE target. `targetLocationId` is required and must be PERSONAL.
2. **Rückgabe — Wäsche (return to laundry):** Return items from PERSONAL locations to a WAESCHE target. No take items. `targetLocationId` is null.
3. **Rückgabe — Pool (return to pool):** Return items from PERSONAL locations to a POOL target. No take items. `targetLocationId` is null.

The `returnLocationId` accepts WAESCHE or POOL. Return items may originate from different PERSONAL locations (no same-location constraint). Movement reasons: `CHECKOUT` for take items, `RETURN` for return items.

Validation: target must be PERSONAL when set; return target must be WAESCHE or POOL when set; take and return cannot both be empty; duplicate items across take/return rejected.

Any authenticated user may perform a Checkout. Discrepancy handling for taken items (warning when a scanned item is not at a POOL location) is a client-side UX concern only.

### Item lookup endpoints

Two purpose-built endpoints serve the Checkout flow's item picker:

- `GET /api/clothing/items/by-barcode/{barcode}` — strict-equality lookup for the HID barcode scanner, matching either the station `Barcode` or the `Hersteller-Barcode`. Returns a `ResolvedClothingItem` DTO carrying the item plus its current location's name and type. 404 when the barcode is unknown **or** when the requesting user is not Kleiderwart and the item is at an `onlyVisibleForKleiderwart` location (the two cases are intentionally indistinguishable to clients; logs record the real reason).
- `GET /api/clothing/items/search?q=<text>&limit=<n>` — fuzzy typeahead for the Combobox backup. Matches type name, size, and either barcode (case-insensitive contains, any field). Hard-capped result count, no pagination. Items at `onlyVisibleForKleiderwart` locations are filtered out for non-Kleiderwart callers.
- `GET /api/clothing/locations/{id}/items` — every `ResolvedClothingItem` currently at a location. Any authenticated user; returns 404 when the location is `onlyVisibleForKleiderwart` and the caller is not Kleiderwart, indistinguishable from a missing location. Returns resolved rather than raw items so callers never have to join type names client-side.

### Umlagerung (Relocation)

A Kleiderwart-only batch operation that moves one or more clothing items to any target location regardless of location type. Unlike Checkout, there is no discrepancy protocol — the source location is inferred per item from its current `locationId` in the database. All movements are written atomically in a single transaction sharing a `batchId` with `reason = RELOCATION`. Endpoint: `POST /api/clothing/relocation`. See ADR-0003.

### Inventarisierung (Inventory Reconciliation)

A Kleiderwart-only batch operation that reconciles the system's records for a location against physical reality. The Kleiderwart scans all items physically present at a location, the system compares against its records, and two sets of movements are produced:

- **Found items:** scanned items whose recorded `locationId` differs from the checked location → `fromLocationId = current locationId, toLocationId = checked locationId`
- **Missing items:** items recorded at the checked location but not scanned → `fromLocationId = checked locationId, toLocationId = null` ("Kein Standort")

Movement reason for both: `INVENTORY_RECONCILIATION`. All movements in one batch share a single `batchId` and are written atomically in a single transaction.

Endpoints (Kleiderwart-only, no discrepancy protocol — the Kleiderwart is the authority):
- `POST /api/clothing/inventory-reconciliation/{locationId}/preview` — computes diff (no side effects). Input: `{ scannedItemIds: number[] }`. Response: `{ unchangedItems: ResolvedClothingItem[], foundItems: ResolvedClothingItem[], missingItems: ResolvedClothingItem[] }`.
- `POST /api/clothing/inventory-reconciliation/{locationId}/execute` — applies changes. Input: the full preview response body. Response: `{ batchId: string, foundItemsCount: number, missingItemsCount: number, unchangedItemsCount: number }`.

The execute endpoint trusts the preview — no re-validation. The location picker allows any location type.

### Rückgabe (Return)

A ClothingMovement batch where items move from PERSONAL locations to a POOL or WAESCHE location without taking new items. Implemented as a Checkout with null `targetLocationId` and non-empty `returnItemIds`. Returns items may originate from different PERSONAL locations. Movement reason: `RETURN`. Two variants: wash-return (PERSONAL → WAESCHE) and pool-return (PERSONAL → POOL). See ADR-0004.

### Datenschutzerklärung (Privacy Policy Document)

A single, admin-managed document served publicly at `/privacy-policy`. At most one document is active at any time. Stored as a binary blob in a dedicated `privacy_policy` table alongside metadata (`file_name`, `content_type`, `file_size`, `uploaded_at`). No join is required — all data lives in one row. Managed by `PrivacyPolicyService` and persisted through the explicit JDBC `PrivacyPolicyRepository` (`find` / `save` / `delete`); uploading a new document atomically replaces the previous one.

Accepted formats: PDF (`application/pdf`), HTML (`text/html`), plain text (`text/plain`). Maximum file size: 10 MB. The `Content-Type` response header is derived from the stored `content_type` value; the server never re-detects the MIME type at serve time.

When no document has been uploaded, the endpoint returns `404`. Uploading a new document deletes the existing row and inserts a new one (no version history). The document can also be explicitly deleted by an admin, which returns the endpoint to the `404` state.

The upload/delete admin API lives under `/api/admin/privacy-policy` (ADMIN-only, GET metadata + POST multipart upload + DELETE). The public serving endpoint is `GET /privacy-policy` — a top-level route outside the `/api/**` namespace, accessible without authentication, streamed with the stored `Content-Type` and `Content-Disposition: inline`.

### CurrentUser

The authenticated principal: who the caller signed in as through the OpenID Connect provider. Nothing about it is stored — there is no user table. `username`, `firstName`, `lastName`, optional `email` and `roles` come from the provider's tokens at sign-in, and the roles (`ADMIN`, `KLEIDERWART`) are mapped from the provider's role names (see ADR-0010). A user without a role has basic access: look up, take out and return clothing. It is returned by `/api/public/auth/me`, and its `username` is what lands in `createdBy` and `lastModifiedBy`.

A `CurrentUser` is *not* a person. Tablets in the station run shared logins that belong to nobody, and most people in the organisation never get a login at all — so the signed-in user is *not* a reliable identifier of who is physically performing an action. The person is modelled separately as a `Member`, and the two are **not linked** (see `Member`).

### Member

A person in the fire station's organisation — the human who wears the clothing. Not a login: most members never sign in, and some logins (shared tablet accounts) have no person behind them.

Named `Member` rather than `Firefighter` because the set is the whole organisation, not just operational personnel — Jugendfeuerwehr, Alterskameraden, and administrative staff can all be issued clothing. German UI label: "Mitglied".

A `Member` has a single free-text `name` ("Hans Müller"), not separate first/last name fields. The split was rejected deliberately: the existing locker comments are already written as "Vorname Nachname", so a single field migrates verbatim with no parsing and no risk of mangling an entry. The cost is that the member list sorts by first name; substring search covers surname lookup.

`name` is the only field besides `id` and `metaData`. It is **not unique** — two people in one organisation genuinely can share a name, and a constraint would make the second unrepresentable. Duplicate prevention, if wanted, is a client-side warning.

`Member` is the natural home for person-specific attributes (e.g. a desired clothing size) that cannot live on a shared login. None are modelled yet.

**No link to a login.** There is no `users` table any more (ADR-0010). A future link would store the provider's stable `sub` claim on the member (see the amendment to ADR-0007). Until then, `Member` and the signed-in user are unrelated and merely describe overlapping humans.

**Link to `ClothingLocation`:** one member owns many locations; a location has at most one member. The FK sits on `clothing_locations.member_id` (nullable), modelled as `AggregateReference<Member, Long>?` and serialised as a bare number. Only `PERSONAL` locations may carry a member — the service rejects a `memberId` on any other type, and rejects changing a location's type away from `PERSONAL` while a member is still attached (rather than silently clearing the owner).

Deleting a member sets `member_id` to null on their locations rather than blocking; the client warns beforehand that the clothing in those lockers needs relocating.

The association is written from the location side only. `Member` views list a member's locations read-only. Only the `memberId` crosses the wire — member names are resolved client-side from the members list, which the client needs anyway for the location form's member picker.

**API:** `/api/members`. Reads are open to any authenticated user, because the tablet checkout flow runs without a role and needs member names to render location labels. Create, update, and delete require `KLEIDERWART`. Any later self-service capability (a member editing their own desired size) gets its own endpoint rather than relaxing these.
