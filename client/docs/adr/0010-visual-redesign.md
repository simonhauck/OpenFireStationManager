
# ADR-0010: Visual redesign and navigation by content

**Status:** Proposed
**Date:** 2027-01-01

## Context

The app looked like a generic component-library demo, and firefighters had to pass a dashboard of tiles and the separate "Pool Klamotten" page before they could start the one thing most of them come for: swapping clothing. Tables scrolled sideways on phones. Issue #483 collects the redesign; a prototype compared several directions, and "Schalter" in blue was chosen for a first implementation.

## Decision

- **Look.** Dark blue cloth and the yellow reflective stripe of a firefighter's jacket; Barlow and Barlow Condensed, bundled with the app. Colours live only in `src/theme/appTheme.ts`, so the blue can be exchanged for red without touching components. Yellow marks where you are and the main action of the Pool page, nothing else.
- **Destinations named after their content.** Pool holds what everyone does and the stock; Kleidung is a menu of the clothing pages; Mitglieder is a direct link. The admin settings are in the account menu, because they are rarely needed. This replaces the dashboard tiles and the burger menu. Phones get a bottom bar.
- **Light and dark mode switch in the top bar**, next to the account menu, so it takes one tap.
- **Stock by size group.** One row per size group of the server, one tile per size. Sizes that are out of stock stay visible, because a missing size reads like an error.
- **Parent link instead of breadcrumbs.** The hierarchy is at most two levels deep, so one link back to the list says the same in less space.
- **Focus mode for wizards.** One question and one primary button per step, in fixed positions, without navigation.
- **One surface per content group.** Lists, tables and forms sit on a single bordered surface; cards are never nested.
- **Lists instead of tables on phones.** `ResponsiveTable` renders one `PhoneRow` per entry below 768 px; the wide Historie table switches below 1024 px. Phones sort through a selector because there are no column headers.
- **Edit and delete live in a row menu.** Deleting always asks for confirmation.
- **Informal "du"** in all texts.

## Consequences

- On phones, the swap screen shows Ausgabe and Rückgabe as tabs. [ADR-0005](0005-combined-swap-screen.md) rejected tabs because they hide one side; stacked columns push the second one off a phone screen anyway. Counts in the tab labels and switching to the side a scan landed on make up for it. Tablets and desktops keep both columns.
- ID, Hersteller-Barcode and some Standort columns are hidden until chosen under "Spalten".
- `/pool-clothing` shows the Pool page.
- New pages must be built for 360 px width and for dark mode.

## Alternatives rejected

- **"Start" and "Verwaltung" as the only destinations.** "Start" says nothing about clothing once the app covers other areas, and "Verwaltung" mixed clothing, people and settings in one list.
- **One tile per size in a running list.** With about 30 sizes per type, the same letter wraps at a different place on every screen.
- **A table of letters and numbers** for sizes such as "L-2". It only works for that one format, and the column numbers are easily mistaken for counts.
- **Merging the prototype.** It was written to compare looks, with mock data and duplicated components.
- **Keeping breadcrumbs.** They repeated the page title and wrapped on phones.
