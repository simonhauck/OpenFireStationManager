# Design-Lab: implementation spec

Throwaway prototype comparing three design stances for the clothing screens. The winner gets ported
into `client/src`, so everything is built from real Astryx components, the variant's theme file and
token-backed Tailwind utilities.

## Contract

- A variant lives in `variants/<a|b|c>/` and exports
  `default function Variant({ screen }: { screen: ScreenId })` from `index.tsx`. Split it into files
  per screen (`Shell.tsx`, `Dashboard.tsx`, `Pool.tsx`, `Management.tsx`, `Items.tsx`,
  `Checkout.tsx`, `Return.tsx`, `parts.tsx`).
- `ScreenId`: dashboard, pool, management, items, checkout, return-wash, return-pool (`protocol.ts`).
- Data and logic come from `shared/` only (read these files first): `useStock`, `useItemsTable`,
  `useCheckoutFlow`, `useReturnFlow`, `useScanner`, `useItemSearchSource`, `useSuccessRedirect`,
  `useLocationLabel`, `labels.ts`. They wrap the production reducers and queries. Don't edit
  `shared/`, `host/`, `frame/`, `mock/`, `current/`, `scripts/` or anything in `client/src`; report a
  needed change instead. You may tune your own theme file in `themes/`.
- Reusable from production: `#/components/base/RenderIf`,
  `#/clothing/components/shared/BarcodeImagesGallery` ("Wo finde ich den Barcode?" button and dialog),
  `#/lib/date` `formatDate`. Icons: `lucide-react`.
- Links use `href` with the real application paths: `/dashboard`, `/pool-clothing`,
  `/pool-clothing/checkout`, `/pool-clothing/return?returnTarget=WAESCHE` (or `POOL`),
  `/pool-clothing/inventory-reconciliation`, `/pool-clothing/relocation`, `/clothing-management`,
  `/clothing-management/items` (`/new`, `/batch`, `/<id>/edit`), `/clothing-management/types`,
  `/clothing-management/locations` (`/<id>`), `/members` (`/<id>`), `/user-management`,
  `/admin/settings`, `/impressum`, `/privacy-policy`. Paths outside the lab show a toast.
- The switcher bar is outside your frame. The variant owns its viewport: `100dvh`, media queries and
  the `sm:`/`md:`/`lg:` utilities refer to the frame.

## Design rules for all variants

- Copy is German, taken from the app (read the production page before writing its counterpart).
  Informal "du". New sentences only where the design needs them: short, plain, no filler subtitles,
  no English, no em dashes. No technical words such as "PERSONAL-Standort" in the UI.
- Feature parity with production: every action, field, step, column and link stays reachable.
  Additions that production doesn't have are PROPOSALS: mark them with a `// PROPOSAL:` comment and
  list them in your report. Never invent data the API doesn't provide (no activity feed, no "my
  locker", no due dates).
- One primary button per view. Destructive actions are never solid red in rows; they live in a row
  menu (`MoreMenu`/`DropdownMenu`) and open an `AlertDialog` (copy from production).
- Numbers: `tabular-nums`, right-aligned in tables. Sizes come pre-sorted from the hooks.
- Long names ("Feuerwehrschutzhandschuhe Technische Hilfeleistung", "Maximilian Freiherr von
  Hohenstein-Waldburg") stay readable: wrap at word boundaries, or truncate with the full text in a
  `title`/tooltip. Never break mid-word without a hyphen. Truncation must not hide a size or count.
- Colour carries meaning only together with text or shape (a count of 0 also reads "0").
- Avoid: cards inside cards, a card around every list row, equal icon tiles in a grid, gradients,
  coloured left borders, uppercase tracked labels, `Badge` for everything, big empty hero areas,
  centred body text, emoji.
- No page-level horizontal scroll at 360 px. Touch targets at least 44 px on phones. Sticky action
  bars must not cover content (reserve the space). Text contrast at least 4.5:1 in both modes.
- Both modes must work: tokens only, no raw colours in TSX. Theme-local tokens are available through
  Tailwind's `bg-(--lab-navy)` syntax.
- Loading: `Skeleton` or `Spinner`; error: `Banner`; empty database ("Leer" in the switcher): an
  `EmptyState` that says what is missing and offers the action that fixes it.
- Style through props, theme and Tailwind utilities. No `style={{}}`, no imported CSS, no raw hex/px
  except structural widths. Plain layout `<div>`s with Tailwind are fine where an Astryx stack can't
  express the layout.

## Accessible names the screenshot script relies on

- Spind picker: `Selector` with `label="Spind"`, `placeholder="Spind auswählen..."`,
  `searchPlaceholder="Spind suchen..."`, `hasSearch`.
- The advance button starts with "Weiter"; the final submit is exactly "Bestätigen" or ends in
  "abschließen".
- Wash and pool targets are buttons or radios named with the location label.
- The success view contains the text "Vorgang abgeschlossen".

## Tools

From `client/`: `npm run -s astryx -- component <Name>` (read props before use),
`npm run -s astryx -- template <name>` (page templates and block examples),
`npm run -s astryx -- docs <topic>`.

Build and shoot only your variant, without touching the shared output (replace X):

```sh
export PLAYWRIGHT_BROWSERS_PATH=/opt/data/home/.cache/ms-playwright
LAB_ONLY=X LAB_OUT_DIR=/tmp/lab-X/dist LAB_OUT_FILE=/tmp/lab-X/lab.html npx vite build --config design-lab/vite.config.ts
node design-lab/scripts/shoot.mjs --file=/tmp/lab-X/lab.html --out=/tmp/lab-X/shots --variants=X --widths=desktop,phone --steps --parallel=2
npx tsc --noEmit -p design-lab/tsconfig.json
npx biome check --write design-lab/variants/X
```

`--screens=items`, `--modes=dark` and `--empty` narrow or extend a run; it lists console errors and
page overflow. `python3 -I design-lab/scripts/sheet.py OUT.png 700 IMG...` makes a contact sheet.
Look at your screenshots and fix what looks wrong.

---

## A · Schalter

**Stance:** the app is a counter in the gear room. Somebody comes back from a call, stands at a tablet
or holds a phone, and wants one thing done. Task first, navigation second, one question per screen.
Theme `themes/schalter.ts`: navy cloth, yellow reflective stripe, Barlow Condensed headings, big controls.

- **Shell:** navy top bar (solid `--lab-navy` in both modes): flame icon and "OpenFireStationManager"
  left; on desktop three destinations "Start", "Pool", "Verwaltung" (Verwaltung is a `TopNavMenu`:
  Klamotten Management, Kleidungsstücke, Kleidungstypen, Standorte, Mitglieder, Nutzer Management,
  Admin Einstellungen), avatar right. The current destination is marked by a yellow bar at the header's
  bottom edge; that stripe is the signature, use it sparingly. On phones the same three destinations sit
  in a fixed bottom bar with icon and label, the header keeps mark and avatar, and "Verwaltung" opens a
  `BottomSheet` list. No breadcrumbs. Footer links stay, small, at the page end. Content max ~1120 px.
- **Dashboard:** small line "Hallo Jana", h1 "Was möchtest du tun?". One dominant navy action panel
  "Klamotten tauschen" (one line: "Frische Kleidung nehmen, getragene abgeben"; yellow "Starten"; whole
  panel clickable), with two plain secondary actions "In die Wäsche geben" and "Zurück in den Pool
  geben" as large rows with icon and arrow. Next "Ist meine Größe da?" (PROPOSAL): pick a type, see all
  sizes as large tiles with the pool count, scarce/none distinguishable; default Einsatzjacke. No
  management tiles; one quiet row with "Inventarisierung starten" and "Umlagerung starten".
- **Pool Klamotten:** h1, primary "Klamotten tauschen", the two returns as secondary, Kleiderwart
  actions in a menu "Weitere Aktionen". Location switch (tabs with totals: pools and laundry places,
  scrollable on phones). One row per type: name and total, sizes as big tiles (size large, count
  below), empty sizes dimmed. Dividers, not cards. "Details" link per location.
- **Klamotten Management:** three entries (Kleidungsstücke, Kleidungstypen, Standorte) as rows with
  counts where known, then station-wide stock per type with the same size tiles.
- **Kleidungsstücke:** table for a touch device with merged columns: "Kleidungsstück" (type, below it
  barcode), Größe (large), Standort (location, below it member), Erstellt am, row menu.
  Hersteller-Barcode and ID through the "Spalten" selector (default off). Prominent search, location
  kind as `SegmentedControl` (PROPOSAL). On phones a `List` instead of a scrolling table.
- **Checkout/Return, focus mode:** navigation disappears; the header shows title, "Abbrechen" and slim
  horizontal progress ("Schritt 2 von 5"). One question as h1 per step ("Für welchen Spind?", "Kleidung
  scannen", "In welchen Wäschekorb?", "Alles richtig?"). Fixed bottom action bar: "Zurück" left, one
  60 px primary right. Scan step: a large scan zone showing the last scanned piece big (type, size) as
  feedback; below, "Ausgabe" and "Rückgabe" (tabs with counts on phones, two columns otherwise). Every
  production action: move to the other side, remove, untick locker pieces, origin chip for pieces not
  from the pool, manual search, barcode help. Targets as large tiles. Review: two blocks with target
  ("3 Teile in Spind 07"). Success: full-screen confirmation, big check, counts, both buttons,
  countdown. Return step 1 also offers "Aus Spind auswählen" (sheet/dialog as in production).

## B · Leitstand

**Stance:** an operations console for the Kleiderwart. Everything visible at once, dense, keyboard and
scanner driven; colour only for states. Theme `themes/leitstand.ts`: IBM Plex Sans/Mono, 26-38 px
controls, compact tables, small radii.

- **Shell:** `AppShell` + `SideNav` (collapsible, ~232 px) with sections "Betrieb" (Übersicht, Pool
  Klamotten, Klamotten tauschen, In die Wäsche geben, Zurück in den Pool), "Bestand" (Klamotten
  Management, Kleidungsstücke, Kleidungstypen, Standorte), "Verwaltung" (Mitglieder, Nutzer Management,
  Admin Einstellungen); user menu and footer links in the nav footer. Page header: one compact line (h1
  at most 20 px, meta text, actions right), full-width content. Phone: slim top bar, hamburger, drawer.
- **Dashboard "Übersicht":** figures in ONE divided strip (Im Pool, In der Wäsche, In Spinden, Ohne
  Standort, Gesamt), not separate cards. Main area: left 2/3 the stock matrix of the pools, right 1/3
  "Knapp im Pool" (PROPOSAL): type + size with 0-2 pieces, sorted by count, with how many of that size
  are in the laundry ("1 im Pool, 4 in der Wäsche"). Actions top right: "Klamotten tauschen" primary,
  both returns secondary.
- **Stock matrix:** a real `Table` per size family, because sizes differ by type: group types by size
  system (letter sizes, clothing numbers, shoes, gloves, one-size) so columns are shared; first column
  the type, last column the sum. Cells: count; 0 dimmed on a red-muted tint, 1-2 amber-muted tint,
  otherwise plain; a size the type doesn't have stays blank. Short legend. Derive families from the data
  in one pure function. On phones: sticky first column with inner scroll.
- **Pool Klamotten:** the matrix with a location selector (all pools, each pool, each laundry place) and a
  location summary; all five production actions in the header (secondary ones in a menu when narrow).
- **Klamotten Management:** the matrix station-wide, plus a table "Bestand nach Typ": type, im Pool, in
  der Wäsche, in Spinden, gesamt.
- **Kleidungsstücke:** full-height table with sticky header, single-line compact rows, truncation with
  title, mono barcodes, all production columns and "Spalten"; toolbar in one row: search, type filter,
  location-kind filter with counts, columns, "Neues Kleidungsstück" with import option. A link in the
  type cell opens a detail panel at the right (PROPOSAL; `Drawer`/`BottomSheet` on phones) with all
  fields, "Bearbeiten", "Löschen". Phones show Typ/Größe/Standort only, the rest through the panel.
- **Checkout workbench (PROPOSAL):** no wizard, one screen. Left column input (Spind picker, scanner
  status with last scan, manual search, barcode help); middle two dense lists, Ausgabe and Rückgabe
  (locker inventory with checkboxes, "Nicht im Spind"); right a running receipt: Spind, Ausgabe n,
  Rückgabe n, wash basket picker (radio list, only needed with returns), what is still missing in plain
  words, and "Vorgang abschließen", enabled only when complete. It doubles as the review step. Drive it
  with `useCheckoutFlow` and ignore `state.step` except 5 (done). `selectTarget` resets returns;
  suggested returns are only recomputed in step 2, so call `goToStep(2)` after `selectWashLocation`.
  Before a Spind is chosen the return list explains that it needs one. Success: confirmation replaces
  the receipt, "Neuen Vorgang starten" primary, "Zur Übersicht", countdown. Tablet: two columns; phone:
  stacked, receipt as sticky bottom bar (counts + button) expandable to a `BottomSheet`. The wash basket
  must also be reachable in the page flow on phones.
- **Return workbench:** same frame with one list: input left (scan, manual, "Aus Spind auswählen"), list
  middle as compact table (type, size, barcode, recorded location, remove), receipt with target right.

## C · Laufzettel

**Stance:** the app reads like a well-set form that gets filled in. One calm column, hierarchy from type
size and whitespace, hairlines instead of boxes, no grey page surface. Closest to today's identity: the
owner's Outfit font and fire orange, used properly. Theme `themes/laufzettel.ts`.

- **Shell:** white page, `TopNav` with wordmark and production's text links, selected = orange text plus
  thin underline, avatar right. Content column max ~880 px (table ~1120 px), top margin 48-64 px desktop,
  24 px phone, h1 about 40 px desktop, 30 px phone, medium weight. Breadcrumb only on Kleidungsstücke.
  Phone: hamburger and drawer. Footer as in production, quiet.
- **Dashboard:** h1 "Willkommen, Jana". A sentence built from data at about 24 px ("Im Pool liegen 113
  Teile, 24 sind in der Wäsche.", numbers in orange text). The three everyday actions as a list of large
  text links with one-line explanation, hairlines and arrow, the first with the primary button. "Was
  gerade fehlt" (PROPOSAL): per type one line naming the sizes with count 0 in all pools. "Verwalten":
  the areas as a two-column list of text links with their production descriptions.
- **Pool Klamotten:** h1, one primary, other actions as ghost buttons in one row. One section per pool
  with heading and total right. Inside: type name left (~260 px), right the size run set as text, each
  size with its count as a small pair (52 with "×5"), even spacing, zeros struck through and dimmed;
  hairline between types. No tiles, no chips. Laundry locations below, collapsed (`Collapsible`).
- **Klamotten Management:** the three areas as links with description, then per type name, total and a
  proportional size run: thin token-backed bar per size with label and count.
- **Kleidungsstücke:** airy table, few columns by default (Typ with Größe, Barcode, Standort with member,
  Erstellt am), the rest via "Spalten"; hairline rows, row menu always reachable. Large search field;
  result count as text ("443 Kleidungsstücke"). Phone: two-line list rows.
- **Checkout/Return, inline wizard:** the Laufzettel itself: all steps stacked in one column (template
  `form-wizard-inline`). Finished steps collapse to one line with their result and "Ändern" ("Spind 07 –
  Anna Berger"; "2 Teile Ausgabe, 1 Teil Rückgabe"), the active step is open, later steps show number and
  title, dimmed. "Weiter" at the end of the open step, sticky at the bottom on phones. Scan step: scanner
  state as one line with a pulse dot, then Ausgabe and Rückgabe as hairline lists (two columns from
  900 px), all production actions. The step "Überprüfen" prints the slip in one framed sheet (the only
  box on the page): Spind, Ausgabe, Rückgabe, Ziel, "Bestätigen". Done: the slip stays, with "Vorgang
  abgeschlossen", both buttons, countdown.
