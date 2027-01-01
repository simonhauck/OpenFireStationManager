
# ADR-0010: Visual redesign and two-destination navigation

**Status:** Proposed
**Date:** 2027-01-01

## Context

The app looked like a generic component-library demo, and firefighters had to pass a dashboard of tiles and the separate "Pool Klamotten" page before they could start the one thing most of them come for: swapping clothing. Tables scrolled sideways on phones. Issue #483 collects the redesign; a prototype compared several directions, and "Schalter" in blue was chosen for a first implementation.

## Decision

- **Look.** Dark blue cloth and the yellow reflective stripe of a firefighter's jacket; Barlow and Barlow Condensed, bundled with the app. Colours live only in `src/theme/appTheme.ts`, so the blue can be exchanged for red without touching components. Yellow marks where you are and the main action of the Start page, nothing else.
- **Two destinations.** Start holds what everyone does and the stock; Verwaltung is a role-filtered menu. This replaces the dashboard tiles and the burger menu. Phones get a bottom bar.
- **Parent link instead of breadcrumbs.** The hierarchy is at most two levels deep, so one link back to the list says the same in less space.
- **Focus mode for wizards.** One question and one primary button per step, in fixed positions, without navigation.
- **One surface per content group.** Lists, tables and forms sit on a single bordered surface; cards are never nested.
- **Lists instead of tables on phones.** `ResponsiveTable` renders one `PhoneRow` per entry below 768 px; the wide Historie table switches below 1024 px. Phones sort through a selector because there are no column headers.
- **Edit and delete live in a row menu.** Deleting always asks for confirmation.
- **Informal "du"** in all texts.

## Consequences

- On phones, the swap screen shows Ausgabe and Rückgabe as tabs. [ADR-0005](0005-combined-swap-screen.md) rejected tabs because they hide one side; stacked columns push the second one off a phone screen anyway. Counts in the tab labels and switching to the side a scan landed on make up for it. Tablets and desktops keep both columns.
- ID, Hersteller-Barcode and some Standort columns are hidden until chosen under "Spalten".
- `/pool-clothing` shows the Start page.
- New pages must be built for 360 px width and for dark mode.

## Alternatives rejected

- **Merging the prototype.** It was written to compare looks, with mock data and duplicated components.
- **Keeping breadcrumbs.** They repeated the page title and wrapped on phones.
