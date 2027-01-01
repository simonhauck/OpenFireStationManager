
# AGENTS.md — OpenFireStationManagerClient

Guidance for agentic coding assistants working in the `client/` component.

> For monorepo-level context (project overview, formatting ownership, CI/CD status) see the
> root `AGENTS.md`.

---

## Overview

React 19 + TypeScript frontend for OpenFireStationManager, built with Vite. Routing uses
TanStack Router, server state uses TanStack Query, and UI should be composed primarily from
Astryx components.

**Tech stack:**

- React 19 + TypeScript + Vite 7
- TanStack Router (file-based routes, auto code-splitting)
- TanStack Query for API data fetching and mutations
- Astryx (`@astryxdesign/core`) as the default component library, with a custom theme in
  `src/theme/`
- Tailwind CSS for layout/alignment/spacing utilities, wired to Astryx design tokens
- OpenAPI-based frontend bindings generated via `prepareEnv`

All commands below are run from the `client/` directory.

---

## Commands

|            Purpose             |               Command                |
|--------------------------------|--------------------------------------|
| Start dev server               | `npm run dev`                        |
| Production build               | `npm run build`                      |
| Preview production build       | `npm run preview`                    |
| Run unit tests                 | `npm run test`                       |
| Run Playwright tests           | `npm run test:e2e`                   |
| Run Playwright tests (UI mode) | `npm run test:e2e:ui`                |
| Format and lint check          | `npm run format:check`               |
| TypeScript type check          | `npm run build:check`                |
| Format and lint auto-fix       | `npm run format:fix`                 |
| Generate frontend API bindings | `npm run prepareEnv`                 |
| Astryx component docs          | `npm run astryx -- component <Name>` |
| List Astryx components         | `npm run astryx -- component --list` |

---

## Testing Strategy

The frontend test layers are defined by **ADR-0007**. Pick the cheapest layer that can express
the behaviour:

1. **Unit (`vitest`, node)** — pure logic: reducers, wizard step machines, parsers, formatters,
   comparators, and derived state. This is the default home for behaviour.
2. **Component (`vitest` + jsdom + Testing Library)** — a **fallback** for rendering-only
   concerns: conditional rendering, dialog visibility, empty/error states, and prop-driven
   markup. Not for workflows or navigation.
3. **E2E (`Playwright`)** — **exactly one happy-path test per user workflow**, plus all
   browser-boundary behaviour: auth/session/cookies, redirects/history, scanner input, file
   upload, and real API round-trips.

Run unit/component tests with `npm run test`; run E2E with `npm run test:e2e` (or
`npm run test:e2e:ui` for interactive UI mode).

### Verification rule

Before reporting work done or opening a PR, run the tests for every layer the change touched.
E2E is required whenever the change touches UI, routes, or user-facing copy: run the affected
specs (`npx playwright test tests/specs/<file>`) while iterating, and the full suite once before
finishing. Backend-only changes are verified by the server tests and need no Playwright run. The
`e2e` CI job runs the full suite as a required check.

### E2E structure rules

- **One test = one workflow.** A spec covers a single user journey end to end.
- **No chaining.** Do not sequence independent workflows inside one test to save setup.
- **One happy path per workflow.** Assert a workflow's happy path exactly once across the suite.
- **No full-workflow re-runs to assert a variation.** Rendering, state and branch variations
  belong in unit/component tests. Length is a smell: if a spec grows past its one journey, it is
  hiding tests that belong in a lower layer.

### Seeding rule

Preconditions **seed through the `/api/test` endpoints**, never by re-driving a covered UI
workflow. The test-profile controllers call domain services with production DTOs, are part of
the committed OpenAPI contract under the `Test` tag, and are called from Playwright with the
generated types via the helpers in `tests/api/`. Seed helpers use a plain request context — no
browser.

### Disposition rule

Every removed E2E test is either **moved to a unit/component test**, **already covered by a
server integration test**, or **consciously dropped and named**. Record the disposition when
removing a test; never delete silently.

### Infrastructure

Playwright starts both the backend and the Vite dev server via `webServer` in
`playwright.config.ts`. Both use `reuseExistingServer: true`, so if you already have them
running locally Playwright will not start a second copy.

The backend is started with `SPRING_PROFILES_ACTIVE=test`, which enables the `/api/test/**`
endpoints used to create test personas and seed fixtures. These endpoints do **not** exist in
the production profile.

### Screenshots

Look at the result of every visible change. `npm run screenshots` saves a picture of every page
and wizard step to `screenshots/<project>/<name>.png` (gitignored). It needs Docker and a
downloaded Chromium (`npx playwright install chromium`), nothing else has to be running.

```bash
npm run screenshots -- --project=desktop --project=phone   # fewer screens
npm run screenshots -- --project=phone -g "item|checkout"  # fewer pages
```

- **Projects:** `desktop`, `desktop-dark`, `tablet`, `phone`, `phone-dark`, `phone-small`.
- **Output:** lines starting with `⚠` report crashes, console errors, sideways scrolling and
  text that does not fit into its box. They do not fail the run; a failed run means that a picture
  is missing.
- **Data:** every run starts its own server (ports 8090 and 3010) on the database
  `ofsm_screenshots`, which it drops and fills with the same sample station. Development data is
  never touched, and development servers can keep running.
- **New route:** add it to `tests/screenshots/pages.shots.ts`. New wizard steps go to
  `wizards.shots.ts`, which uses the page objects of the E2E tests.

#### Pictures of a running app

`npm run screenshots:live` takes the same pictures of an app that is already running, with the
data that is in it. `PAGES` takes paths or addresses copied from the browser, separated by spaces.

```bash
PAGES="http://localhost:3000/clothing-management/items/42" npm run screenshots:live
PAGES="/members /dashboard" APP_USER=user npm run screenshots:live -- --project=phone
```

- **Output:** `screenshots/live/<project>/<path>.png` and the same `⚠` lines.
- **Sign-in:** through Keycloak as `APP_USER` (`admin`, `kleiderwart` or `user`; default `admin`).
  `APP_PASSWORD` defaults to the user name, as in the local realm.
- **Other address:** `APP_URL`, default `http://localhost:3000`.

### Reproducing a problem

When somebody reports a problem they see, reproduce it in the running app before you change code.
Use `npx playwright cli` from `client/`: it keeps a browser open between commands, so you can look,
click and look again. `.playwright/cli.config.json` selects the right browser.

```bash
npx playwright cli open http://localhost:3000/clothing-management/items   # leads to the sign-in
npx playwright cli fill "#username" admin
npx playwright cli fill "#password" admin --submit                       # returns to the page
npx playwright cli find "Einsatzjacke"                                   # part of the page as text, with refs
npx playwright cli click "getByRole('button', { name: 'Neues Kleidungsstück' })"  # or a ref, e.g. e15
npx playwright cli screenshot --filename=screenshots/cli/problem.png
npx playwright cli console error
npx playwright cli requests
npx playwright cli close
```

1. **Ask for what is missing:** the address, the user's role, the steps, and the screen size if the
   layout is affected. If no app is running, ask; its data is part of the problem.
2. **See the problem yourself.** Take a picture, and check `console error` and `requests` for the
   cause. If it does not show up, say so instead of guessing.
3. **Fix it, then repeat the same steps** and compare the pictures. Add a test that fails without the
   fix.

- **Screen and colors:** `resize 390 844`, `set-color-scheme dark`.
- **Server errors:** `route "**/api/members" --status=500` simulates one, `unroute` ends it.
- **Problem only in the person's own browser** (a half-filled form, for example): if that browser was
  started with `--remote-debugging-port=9222`, `attach --cdp=http://localhost:9222` shows the open
  tab without reloading it. End with `detach`.
- **Changes are real:** clicking "Löschen" deletes. That is fine for local data; on any other system,
  only look.
- **All commands:** `npx playwright cli --help`, or the guide in
  `node_modules/playwright-core/lib/tools/skills/playwright-cli/SKILL.md`.

### Folder structure

```text
tests/
├── global-setup.ts     ← creates personas, saves auth state to playwright/.auth/
├── api/                ← `/api/test` seeding helpers (generated types, no browser)
├── pages/              ← page objects (one per route/feature)
├── screenshots/        ← `npm run screenshots`: sample data, pages, wizards
└── specs/              ← Playwright specs, `<feature>.spec.ts`
playwright.config.ts
playwright/.auth/       ← gitignored session state files written by global-setup
```

### Authentication

`global-setup.ts` runs once before the test suite. It creates three test personas with
UUID-suffixed usernames (so parallel runs and shared databases never collide), obtains a session
for each one from the test-only `POST /api/test/session` endpoint (no UI login), and writes the
session cookie into its `storageState` file:

|    Persona    |     Roles     |              Auth file              |
|---------------|---------------|-------------------------------------|
| `admin`       | `ADMIN`       | `playwright/.auth/admin.json`       |
| `kleiderwart` | `KLEIDERWART` | `playwright/.auth/kleiderwart.json` |
| `user`        | none          | `playwright/.auth/user.json`        |

Only `tests/specs/auth.spec.ts` signs in for real: it uses the local Keycloak from
`infrastructure/local/docker-compose.yml` (demo user `admin` / `admin`), which must be running.

Activate a persona in a spec with `test.use`:

```ts
test.use({ storageState: "playwright/.auth/kleiderwart.json" })
```

### Page Object pattern

Every route gets a page object in `tests/pages/`. A page object owns:

- Navigation helpers (`goto()`, `gotoNew()`, etc.)
- Locator methods that return a `Locator` for a specific element (for assertions in tests)
- Action methods that interact with the page (`fillName()`, `submitForm()`, etc.)

Page objects do **not** contain assertions. Keep `expect(...)` calls in the spec files.

```ts
// ✅ correct — page object returns a locator, spec asserts
await expect(typesPage.typeRow(name)).toBeVisible()

// ❌ avoid — assertion inside page object hides intent from the test
await typesPage.assertTypeVisible(name)
```

Accessible-name matching is substring-based: a locator for `"Barcode (optional)"` also matches
a `Hersteller-Barcode (optional)` field. Add `{ exact: true }` or use a distinct locator when a
new label contains an existing label.

### Seeding helpers

Preconditions live in `tests/api/` as thin helpers over the `/api/test` endpoints. A helper
takes a seeded value (e.g. a clothing type name), calls the test endpoint with a plain
`request` context, and returns the created resource. Use them inside `test.beforeAll` or at
the start of a test to establish data — never to perform the action being tested, and never
by driving the corresponding create form.

```ts
// ✅ correct — seeds via /api/test, spec tests the real behaviour
test.beforeAll(async ({ request }) => {
  type = await seedClothingType(request, `Typ-${randomUUID().slice(0, 8)}`)
})

test("creates an item of that type", async ({ page }) => {
  // ... uses type as a precondition, not the thing under test
})
```

### Data isolation

Tests share a database with manual testing and with each other. To stay safe:

- Use `randomUUID().slice(0, 8)` suffixes for all names and barcodes created in tests.
- Never rely on a clean database; never delete data after a test.
- Never hardcode IDs; use the id returned by a seeding helper, or look it up from the UI.

### Scope

See `docs/adr/0007-frontend-test-layers.md`. E2E covers one happy path per workflow plus
browser-boundary behaviour; everything else belongs in unit or component tests.

---

## Component and UI Rules

- Prefer **small, reusable components** over large page-local blocks.
- Compose feature UIs from Astryx components whenever possible.
- Look up a component's exact props with `npm run astryx -- component <Name>` before
  using it; the Astryx MCP server (`astryx`) serves the same docs.
- Keep custom visual styling to a minimum; prefer Astryx defaults and use Tailwind utility
  classes for layout/alignment/spacing only. Theme changes belong in `src/theme/appTheme.ts`.
- Keep business logic out of presentational components; pass data and handlers via props.

### Conditional Rendering

- **Always** use the `RenderIf` component (`src/components/base/RenderIf.tsx`) for conditional
  rendering inside JSX. Do **not** use inline `&&` short-circuits or ternary expressions to
  conditionally render elements.
- For ternary (either/or) cases, use two adjacent `<RenderIf>` components with complementary
  `when` conditions.
- Guard-clause early returns (loading/error states at the top of a component function) are fine
  and do not need `RenderIf`.

```tsx
// ✅ correct
<RenderIf when={isLoading}>
    <LoadingIndicator/>
</RenderIf>
<RenderIf when={!isLoading}>
    <Content/>
</RenderIf>

// ❌ avoid
{
    isLoading ? <LoadingIndicator/> : <Content/>
}
{
    isLoading && <LoadingIndicator/>
}
```

### Astryx Usage Safety

- Treat `@astryxdesign/core` as a versioned dependency, not copied source.
- **Never swizzle or modify Astryx component source.** Customize through the theme
  (`src/theme/appTheme.ts`), documented props, or Tailwind utility classes.
- Theme changes are global: prefer a change in `appTheme.ts` over per-call-site overrides.
- The managed Astryx block at the bottom of this file is updated by
  `npm run astryx -- init`; do not edit it manually.

---

## API Bindings and Data Layer

- Frontend schema/types are generated from the backend OpenAPI contract.
- Regenerate bindings with:

```sh
npm run prepareEnv
```

- Generated output is written to `src/api/schema.ts`; do not hand-edit generated sections.
- Keep feature-specific query/mutation definitions inside the corresponding feature folder
  (for example `src/clothing/service/queries/*`) and reuse shared query keys from
  `src/api/queryKeys.ts`.
- Use TanStack Query (`useQuery`, `useMutation`, invalidation) for server state, not ad-hoc
  fetch state in components.

---

## Routing

- Routes live under `src/routes/` and must export a `Route` created with `createFileRoute`.
- Use TanStack Router navigation (`Link`, `useNavigate`) for internal navigation.
- Keep route files focused on route concerns; extract reusable UI to components when route files
  become large.

### Feature-folder Routing Convention

- Organize domain functionality in feature folders under `src/<feature>/` (for example `src/clothing/`).
- Keep route files intentionally slim: route declaration + lightweight wiring only.
- Implement page UI, data-fetching hooks, and feature-specific components inside the feature folder.
- Prefer route files that delegate to a single feature entry component (for example
  `src/routes/klamottenmanagement/types.tsx` -> `src/clothing/components/ClothingTypesPage.tsx`).

---

## Project Structure (current)

```text
src/
├── api/                  ← API client, query keys, query/mutation options, generated schema
├── clothing/             ← feature module (components, model, service/queries)
├── components/
│   ├── base/             ← app-specific base components
│   └── layout/           ← layout components
├── theme/                ← Astryx theme (appTheme.ts) + mode provider
├── routes/               ← TanStack Router route files
├── users/                ← users feature module (components, service, metadata)
├── main.tsx              ← app bootstrap (router/query providers)
├── router.tsx            ← router setup
└── routeTree.gen.ts      ← auto-generated, never edit manually
```

---

## Schema-Derived Types

All types extracted from the generated API schema (`components["schemas"]["..."]`)
**must** live in a central model file under the corresponding domain's `model/` directory.

- Use `src/<domain>/model/` for domain-specific types (e.g. `clothing/model/clothingItems.ts`,
  `users/model/user.ts`, `legal/model/legal.ts`).
- Use `src/api/model/` for auth/API-level types (e.g. `api/model/auth.ts`).
- Do **not** define schema-derived type aliases inline in query, service, or component files —
  always import them from the domain's model file.

```ts
// ✅ correct — import from the domain's model (use .ts extension)
import type { ClothingItem } from "#/clothing/model/clothingItems.ts"

// ❌ avoid — inline type alias in a query/service file (extensionless import)
import type { components } from "#/api/schema"

type ClothingItem = components["schemas"]["ClothingItem"]
```

---

## Implementation Preferences

- Keep code type-safe; avoid `any`.
- Prefer `undefined` over `null` for absent values.
- Prefer guard clauses and explicit error handling over silent failure.
- Reuse existing utilities/components before creating new ones.
- Keep edits minimal and feature-focused; avoid unrelated refactors.

<!-- ASTRYX:START -->
Astryx v0.7.27 · 179 components
CLI: run every command as `npx astryx <cmd>` (shown below as `astryx ...-->

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.
When asked to share a page as one file, run `astryx experimental export <page.tsx>`: the file opens anywhere and its controls work; `--reverse` gets the source back.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then Tailwind utilities backed by tokens. No raw hex/px.
- Palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app, never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page. Run `astryx theme add <slug>` to import; in code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any style={{…}}, raw <div>/<span>, imported .css/@apply, or hardcoded/arbitrary value (bg-[#fff], p-[13px]) with the component or a token-backed utility.

`astryx help` lists every command. Key ones beyond the workflow:
search "<query>" find any component / hook / doc / template
discover <words> integrations you could add
docs <topic> getting-started, principles, tokens, theme … (`astryx docs` lists all)
docs cli commands and API reference
docs authoring build an integration package, and every field it holds
upgrade --from <old version> --apply run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.

<!-- ASTRYX:END -->
