
# Client Glossary

Domain language for the React / TypeScript frontend.

## Terms

### Pool

The page after signing in, at `/dashboard`. It asks "Was möchtest du tun?" and offers the three flows open to everyone ("Klamotten tauschen", "In die Wäsche geben", "Zurück in den Pool geben"). Below, **Was ist da?** shows the stock of each `POOL` and `WAESCHE` location as the number of pieces per type and size (see Größenraster). The stock is read-only. Kleiderwarte also get the location's details and "Weitere Aktionen" there, which holds Umlagerung and Inventarisierung.

`/pool-clothing` shows the same page so that bookmarks keep working.

### Größenraster (Size Grid)

The stock of a type whose sizes have two parts, such as "L-2": letters down, numbers across, so that every size has a fixed place. A dashed 0 means the station owns the size but none is left at this location; a blank field means it owns no such size. Sizes that do not fit, such as "M SOGR-7cm Arm" or "?", follow as tiles under **Weitere Größen**. Types that mostly use simple sizes ("52", "XL") show tiles only. `arrangeSizes` decides.

### Navigation

The main destinations, in the top bar or in a bottom bar on phones: **Pool** for everyone, **Kleidung** (a menu with Übersicht, Kleidungsstücke, Kleidungstypen, Standorte and Historie) and **Mitglieder** for the KLEIDERWART. "Admin Einstellungen" is in the account menu. Each destination is named after its content, so that other areas of the station can be added next to it. `navigation.ts` is the single list.

### Standort

User-facing label for `ClothingLocation`.

Location pickers (combobox dropdowns) display a formatted label built from the location's fields:

- Name only: `Spind 5`
- Name + member: `Spind 5 – Hans Müller`
- Name + comment: `Spind 5 – defekt`
- Name + member + comment: `Spind 5 – Hans Müller – defekt`
- Name + member + type: `Spind 5 – Hans Müller (Persönlicher Standort)`

A `PERSONAL` location's owner is the linked `Mitglied`; the `comment` field is generic free text alongside it ("defekt", "hinten links"). Both are shown when both are present. Before the member migration, `comment` was where the owner's name was written by hand — hence the fallback. Whether the type is shown depends on the picker context — checkout hides the type (all options are PERSONAL), relocation shows it (any type may appear).

Outside pickers, a standalone Standort reference renders as a text link to the Standort detail page through `LocationName`. Headings and composed labels stay plain text, and chips are reserved for metadata such as the location type or a checkout origin. See ADR-0009. Entity links are access-aware: `EntityNameLink` renders plain text when the current user does not hold the target page's role, so members, Standorte, and clothing items never link to a role-guard dead end.

The read-only detail page at `/clothing-management/locations/{id}` is KLEIDERWART-only. It shows the location's metadata (type, linked Mitglied, comment, Nur Kleiderwart and audit fields) in a **Details** section and every garment currently assigned to it in a **Kleidung** section. The clothing list reuses `ClothingItemsTable` with search, sorting and pagination; item type/size labels link to the item detail page through `ClothingItemLink` when the user may access clothing management. A **Historie** section below lists all arrivals and departures, including garments that have left since. Deleting a Standort unassigns its clothing (`clothing_items.location_id` is set to null) but keeps the items, which the shared delete dialog makes explicit.

### Historie

User-facing label for the log of `ClothingMovement`s: which garment moved from where to where, when, why (**Vorgang**) and which login recorded it. KLEIDERWART-only.

`/clothing-management/history` shows all movements, newest first, and is reached from the "Kleidung" menu and its "Übersicht" page. `MovementHistoryTable` is the shared table. It pages on the server, because the log grows without limit (server ADR-0010), so `useClientPagination` does not apply here.

- **Von / Nach** show the Standort name and owner as they were at the time. A deleted Standort keeps its name but has no link; a missing side reads "Kein Standort".
- **Erfasst von** is the login, not the person who handled the garment, because station tablets share logins. That is why it is not called "Durchgeführt von".
- The **Vorgang** is a non-interactive badge; garments, Standorte and Mitglieder are text links (ADR-0009).

The overall view can be filtered by free text (type, size, either barcode), Vorgang, Standort (matches Von and Nach) and period. The filters live in the URL, so a view can be bookmarked; `historyFilter.ts` parses them and turns the local calendar days into instants, with the last day included.

The query key lies below `queryKeys.clothingItems()`, so everything that moves items also refreshes the history.

### Klamotten / Kleidung

Informal vs. formal labels for clothing items. Both appear in the UI; "Klamotten" tends to be used in headings/navigation, "Kleidung" in form labels.

The read-only detail page of one garment at `/clothing-management/items/{id}` is KLEIDERWART-only and the target of every garment link. It shows a **Details** section and the garment's own **Historie**, which ends with who registered it and when. That line comes from the item itself, so garments without recorded movements still show their origin. Deleting a garment also deletes its history, which the shared delete dialog says.

### Barcode

User-facing label for the station-assigned barcode of a `ClothingItem` (item form: "Barcode (optional)"; item table: below the type name). Optional. Distinct from the **Hersteller-Barcode**.

### Hersteller-Barcode

User-facing label for the barcode a manufacturer or supplier prints on a garment. Optional; entered next to the `Barcode` on the item form and in the batch import's third CSV column. Its table column is hidden until chosen under "Spalten". Either barcode resolves an item when scanned.

### Location type

UI surfaces the four backend types (POOL, WAESCHE, PERSONAL, OTHER) when creating/editing a `Standort`. Only POOL is selectable as a checkout source; only PERSONAL is selectable as a checkout target; WAESCHE and POOL are selectable as return targets.

### Focus mode

The full-screen frame of the four wizards (`FocusFrame`). Navigation and footer are hidden; the bar on top names the flow and the step and offers "Abbrechen", the bar at the bottom holds "Zurück" and the one button that leads on. Each step asks one question.

### Touch targets

A coarse-pointer theme adaptation raises control sizes on all touch devices, on every route. Nothing may be smaller than 44 px there.

### Ausgabe (Issue)

One of the two lists of the combined swap screen (left column, or a tab on phones): items that will be moved to the chosen PERSONAL Standort. The same word labels the take section of the review step. Counterpart: Rückgabe.

### Checkout flow

The `/pool-clothing/checkout` route is a single route that runs an internal step machine; it is not a set of sub-routes. Wizard steps in order: pick target PERSONAL → combined Ausgabe/Rückgabe screen → if any returns, pick WAESCHE → review screen → submit (5 steps). There is no source-pool pre-selection; the source is inferred per item from the item's current `locationId`.

The combined screen (ADR-0005) sorts every scanned or selected item automatically: items recorded at the chosen Standort are return candidates and are selected in the right Rückgabe column; everything else goes to the left Ausgabe column. Phones show the two columns as tabs and switch to the one the scanned item landed in. The right column lists the Standort's full contents with a per-item checkbox; items of a taken type are pre-selected (type match, size ignored). Each Ausgabe row has a swap action ("Zur Rückgabe verschieben") to force a return; forced returns appear below the Spind inventory under "Nicht im Spind" as bordered rows with an origin chip and the mirrored swap action ("Zur Ausgabe verschieben"). The recorded location of non-POOL items is shown inline as a chip — there is no confirmation dialog. Unticking a locker row keeps the item; the swap icon moves a forced return back to Ausgabe. Continue is enabled while either column has content, so a return-only batch can run through the swap flow.

The route is reached from "Klamotten tauschen" on the Pool page; it is also reachable by direct URL. Every signed-in user may use it.

Picker UI scales by cardinality:

- **Few items (a handful of WAESCHE locations):** tile grid, single tap, no search.
- **Many items (>100 PERSONAL locations, >1000 clothing items):** searchable Combobox with typeahead, primary input on tablet. For items the barcode scanner is the primary input and the Combobox is the backup.

### Barcode-Bilder

The barcode guide on every scanner screen: a "Wo finde ich den Barcode?" button in the scanner's mode-switch row (hidden when no type has an image) opens a dialog showing all `BarcodeImage`s grouped by clothing type at a readable size; tapping an image opens it full-screen. Managed by the Kleiderwart on the clothing type create and edit pages. Replaced the always-visible gallery of #325, which consumed too much scanner space while its tiles stayed too small to recognize.

### Inventarisierung (Inventory Reconciliation)

The `/pool-clothing/inventory-reconciliation` route is a KLEIDERWART-only wizard for reconciling the system's records for a location against physical reality. Reached from "Weitere Aktionen" on the Pool page. The route is `RoleGuard`-ed for the `KLEIDERWART` role.

4-step wizard: 1) Standort wählen → 2) Kleidung scannen (running count) → 3) Alles richtig? (preview of Fehlend, Gefunden and Unverändert; missing items end up with Kein Standort) → 4) Fertig (summary with auto-redirect).

### Umlagerung (Relocation)

The `/pool-clothing/relocation` route is a KLEIDERWART-only batch operation for moving items between locations of any type. Reached from "Weitere Aktionen" on the Pool page. The route is `RoleGuard`-ed for the `KLEIDERWART` role.

### Rückgabe (Return)

The word also labels the second list of the combined swap screen (see Checkout flow); this section covers the return-only route.

The `/pool-clothing/return` route handles clothing returns without taking new items. Two variants reached from the Pool page:

- **"In die Wäsche geben"** → `?returnTarget=WAESCHE` — return items to a laundry basket.
- **"Zurück in den Pool geben"** → `?returnTarget=POOL` — return clean items to the pool.

The route uses an internal step machine (separate from Checkout): select return items → pick return target (tile grid, filtered by mode) → review → submit. Items are scanned, searched by hand, or ticked from the contents of a Spind ("Aus Spind auswählen"). Scanner has no discrepancy guard. Returns may originate from different PERSONAL locations. Submits to `POST /api/clothing/checkouts` with null `targetLocationId`. Every signed-in user may use it.

### Page Section

The frame of every regular page: a link to the parent page (`ParentLink`, only on subpages), title, optional subtitle, optional actions with at most one primary button, then the content. It sits directly on the page background.

### Page Sub Section

A titled content group inside a `Page Section`, with an optional subtitle and right slot. Its content usually is a `Sheet` (divided rows), `TableSheet` or `Panel` (form or field values). These are the only surfaces; they are never nested.

### Admin Settings

The `/admin/settings` route (ADMIN-only via `RoleGuard`, reached from "Admin Einstellungen" in the account menu) hosts application-wide configuration. It renders a `Page Section` containing the `Datenschutzerklärung` sub-section: it shows the currently active privacy policy document's name and upload date (or a "no document uploaded yet" empty state), a file picker plus upload button, a delete action, and a "Vorschau" link to the public `/privacy-policy` URL. Data and mutations use TanStack Query (`privacyPolicyQuery`, `uploadPrivacyPolicyMutation`, `deletePrivacyPolicyMutation`); a 404 from the metadata endpoint is treated as the empty state rather than an error.

### Datenschutzerklärung (Privacy Policy Document)

The admin-uploadable privacy policy document, managed under `/admin/settings`. Accepted formats: PDF, HTML, plain text. At most one document is active at a time. Uploading replaces the current document; explicit deletion is also available. When no document is uploaded the admin UI shows a clear "no document uploaded yet" state. The document itself is served directly by the backend at `/privacy-policy` (not via the frontend); the admin UI links to that URL for preview purposes.

### Mitglied

User-facing label for `Member` — a person in the organisation. Deliberately distinct from the signed-in user: sign-in happens at the OpenID Connect provider and there is no user management in the app, so Mitglieder are people on the roster and the two are not linked.

Top-level route `/members`, `KLEIDERWART`-guarded, with an entry in `DESTINATIONS` (`navigation.ts`) and, because it has subpages, in `PARENT_LABELS` (`parentPage.ts`). Four routes: list, `/new`, `/$memberId` (detail), `/$memberId/edit`.

The **detail page** is the "what gear does this person have?" screen and is the reason a detail view exists at all. Three sections: Kopf (name, audit metadata, Bearbeiten/Löschen actions); Standorte (the member's locations, each linking to the location detail page — assignment is only ever written from the location side); Kleidung (every item currently in those locations, from `GET /api/clothing/locations/{id}/items`, one call per locker). Each clothing group heading keeps the Standort name plain and adds an explicit **Details** action to the location detail page.

Standalone member references render through `MemberName` as text links to the detail page; names embedded in composed location labels remain plain text. See ADR-0009.

Deleting a member unassigns their locations rather than blocking. The delete dialog states how many locations and clothing items are affected and warns that the clothing needs relocating.

No batch import — the one-off bulk load happens in the backend migration from locker comments; afterwards members arrive one at a time.
