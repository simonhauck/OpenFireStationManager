import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import type { ClothingLocation } from "#/clothing/model/clothingLocations"
import type { ClothingType } from "#/clothing/model/clothingType"
import type {
  ClothingLocationSizeSummary,
  ClothingTypeSizeSummary,
  SizeGroupSummary,
} from "#/clothing/model/overview"
import type { Member } from "#/members/model/member"
import type { UserAccount } from "#/users/model/user"

// mulberry32: deterministic, so every reload shows the same station
let seed = 112
function random() {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const int = (min: number, max: number) =>
  min + Math.floor(random() * (max - min + 1))
const pick = <T>(values: readonly T[]) => values[int(0, values.length - 1)]

function date(fromYear = 2023, toYear = 2026) {
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${int(fromYear, toYear)}-${pad(int(1, 12))}-${pad(int(1, 28))}T${pad(int(7, 21))}:${pad(int(0, 59))}:00Z`
}

function metaData(createdAt = date(2023, 2024)) {
  return {
    createdAt,
    createdBy: "jbrandt",
    lastModifiedAt: createdAt,
    lastModifiedBy: "jbrandt",
  }
}

const range = (from: number, to: number, step = 1) =>
  Array.from({ length: (to - from) / step + 1 }, (_, i) =>
    String(from + i * step),
  )

// stock: how many garments of each size sit in [main pool, second pool, laundry]
const catalogue = [
  {
    name: "Einsatzjacke HuPF Teil 1",
    sizes: range(46, 60, 2),
    pool: [1, 2, 3, 5, 2, 1, 0, 1],
    second: [0, 1, 1, 2, 1, 0, 0, 0],
    laundry: [0, 0, 2, 2, 1, 0, 0, 0],
  },
  {
    name: "Einsatzüberhose HuPF Teil 4",
    sizes: [...range(46, 60, 2), "102"],
    pool: [0, 2, 2, 4, 1, 1, 1, 0, 1],
    second: [1, 0, 1, 1, 1, 0, 0, 0, 0],
    laundry: [0, 0, 1, 2, 1, 0, 0, 0, 0],
  },
  {
    name: "Feuerwehrschutzhandschuhe Technische Hilfeleistung",
    sizes: range(7, 12),
    pool: [1, 1, 4, 3, 1, 0],
    second: [0, 1, 2, 2, 0, 0],
    laundry: [0, 0, 0, 0, 0, 0],
  },
  {
    name: "Flammschutzhaube",
    sizes: ["S/M", "L/XL", "Einheitsgröße"],
    pool: [1, 7, 2],
    second: [1, 2, 1],
    laundry: [1, 3, 1],
  },
  {
    name: "Feuerwehrstiefel Schnürstiefel",
    sizes: range(38, 48),
    pool: [1, 0, 0, 1, 1, 2, 1, 2, 0, 1, 0],
    second: [0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0],
    laundry: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
  {
    name: "Einsatzhose leicht",
    sizes: ["25", "27", ...range(46, 58, 2)],
    pool: [1, 0, 0, 1, 1, 2, 2, 0, 1],
    second: [0, 0, 0, 0, 1, 1, 0, 0, 0],
    laundry: [0, 0, 0, 0, 1, 1, 0, 0, 0],
  },
  {
    name: "Softshelljacke mit Reflexstreifen",
    sizes: ["XS", "S", "M", "L", "XL", "XXL", "3XL"],
    pool: [2, 1, 1, 1, 0, 1, 1],
    second: [0, 0, 1, 1, 0, 0, 0],
    laundry: [0, 0, 1, 1, 0, 0, 0],
  },
  {
    name: "Poloshirt Dienstkleidung",
    sizes: ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL"],
    pool: [1, 2, 2, 1, 1, 1, 0, 1],
    second: [0, 1, 1, 1, 0, 0, 0, 0],
    laundry: [0, 0, 2, 2, 1, 0, 0, 0],
  },
  {
    name: "Warnweste Einsatzleitung",
    sizes: ["M/L", "XL/XXL", "Einheitsgröße"],
    pool: [2, 1, 1],
    second: [1, 0, 1],
    laundry: [0, 0, 0],
  },
]

export const clothingTypes: ClothingType[] = catalogue.map((entry, i) => ({
  id: i + 1,
  name: entry.name,
  metaData: metaData(),
}))

const memberNames = [
  "Maximilian Freiherr von Hohenstein-Waldburg",
  "Anna-Katharina Schulze-Oberländer",
  "Jana Brandt",
  "Jürgen Müller",
  "Sören Weiß",
  "Björn Köhler",
  "Ayşe Yıldırım",
  "Lukas Schmidt",
  "Marie-Sophie Lindenthal-Großkreutz",
  "Tobias Jäger",
  "Felix Hoffmann",
  "Laura Schäfer",
  "Jonas Wagner",
  "Lea Becker",
  "Niklas Schröder",
  "Hannah Zimmermann",
  "Paul Krüger",
  "Sophie Hartmann",
  "Leon Lange",
  "Katharina Werner",
  "Tim Schmitz",
  "Julia Krause",
  "Florian Meier",
  "Lena Lehmann",
  "David Schmid",
  "Christian-Alexander Obermüller",
  "Sarah Köstner",
  "Moritz Huber",
  "Emma Kaiser",
  "Jan-Philipp Vogelsang",
  "Mia Fuchs",
  "Daniel Peters",
  "Clara Möller",
  "Stefan Weber",
  "Nina Groß",
  "Markus Günther",
  "Johanna Frühauf",
  "Sebastian Roth",
  "Mehmet Öztürk",
  "Amelie Baumann",
  "Dominik Franke",
  "Franziska Albrecht",
  "Matthias Simon",
  "Pia Ludwig",
  "Kevin Böhm",
  "Charlotte Winter",
  "Andreas Kraft",
  "Isabell Dörfler",
  "Uwe Schütz",
  "Melanie Heinrich",
  "Ole Petersen",
  "Greta Sommer",
  "Hans-Joachim Brückner",
  "Vanessa Kühn",
  "Till Haas",
  "Ronja Seidel",
  "Patrick Nowak",
  "Elif Demir",
  "Konstantin Graf zu Löwenfels",
  "Frieda Ott",
]

export const members: Member[] = memberNames.map((name, i) => ({
  id: i + 1,
  name,
  metaData: metaData(),
}))

const lockerComments: Record<number, string> = {
  4: "defekt",
  11: "hinten links",
  23: "Schloss klemmt",
  37: "hinten links",
  48: "Schlüssel beim Gerätewart",
}

export const locations: ClothingLocation[] = []
function addLocation(
  type: ClothingLocation["type"],
  name: string,
  extra: Partial<ClothingLocation> = {},
) {
  locations.push({
    id: locations.length + 1,
    type,
    name,
    comment: "",
    onlyVisibleForKleiderwart: false,
    metaData: metaData(),
    ...extra,
  })
}
addLocation("POOL", "Pool Gerätehaus Mitte")
addLocation("POOL", "Pool Lager Obergeschoss", {
  comment: "Zugang über die Treppe neben der Fahrzeughalle",
})
addLocation("WAESCHE", "Wäschekorb Einsatzkleidung")
addLocation("WAESCHE", "Wäschekorb Dienstkleidung")
addLocation("WAESCHE", "Externe Reinigung", { comment: "Abholung dienstags" })
for (let i = 0; i < 55; i++) {
  addLocation("PERSONAL", `Spind ${String(i + 1).padStart(2, "0")}`, {
    memberId: members[i].id,
    comment: lockerComments[i + 1] ?? "",
  })
}
addLocation("OTHER", "Einsatzleitwagen Kleiderbox")
addLocation("OTHER", "Archiv ausgemusterte Kleidung", {
  onlyVisibleForKleiderwart: true,
})

type Draft = { typeId: number; size: string; locationId?: number }
const drafts: Draft[] = []

// one body build per member keeps the sizes within a locker plausible
for (const locker of locations.filter((l) => l.type === "PERSONAL")) {
  const build = int(0, 2) + int(0, 2) + int(0, 1) // 0..5, bell shaped
  const shoe = int(40, 45)
  const glove = 8 + Math.min(2, Math.floor(build / 2))
  const letter = ["S", "M", "M", "L", "XL", "XXL"][build]
  const numeric = String(48 + build * 2)
  const sizeFor: Record<number, string> = {
    1: numeric,
    2: numeric,
    3: String(glove),
    4: build < 3 ? "S/M" : "L/XL",
    5: String(shoe),
    6: numeric,
    7: letter,
    8: letter,
    9: build < 3 ? "M/L" : "XL/XXL",
  }
  const typeIds = [1, 2, 3, 5]
  const optional = [4, 6, 7, 8]
  const extras = int(0, 3)
  for (let i = 0; i < extras; i++) {
    typeIds.push(...optional.splice(int(0, optional.length - 1), 1))
  }
  for (const typeId of typeIds) {
    drafts.push({ typeId, size: sizeFor[typeId], locationId: locker.id })
  }
}

catalogue.forEach((entry, typeIndex) => {
  entry.sizes.forEach((size, sizeIndex) => {
    const add = (count: number, locationId: number) => {
      for (let i = 0; i < count; i++) {
        drafts.push({ typeId: typeIndex + 1, size, locationId })
      }
    }
    add(entry.pool[sizeIndex], 1)
    add(entry.second[sizeIndex], 2)
    // Dienstkleidung (Poloshirt, Softshell) has its own basket
    const basket = typeIndex >= 6 ? 4 : 3
    const external =
      typeIndex < 2 ? Math.floor(entry.laundry[sizeIndex] / 2) : 0
    add(entry.laundry[sizeIndex] - external, basket)
    add(external, 5)
  })
})

const elw = locations.find((l) => l.name === "Einsatzleitwagen Kleiderbox")
for (let i = 0; i < 4; i++) {
  drafts.push({ typeId: 9, size: "Einheitsgröße", locationId: elw?.id })
}
for (let i = 0; i < 8; i++) {
  const typeIndex = int(0, catalogue.length - 1)
  drafts.push({ typeId: typeIndex + 1, size: pick(catalogue[typeIndex].sizes) })
}

function ean13(n: number) {
  const digits = `40${String(n).padStart(10, "0")}`
  const sum = [...digits].reduce(
    (acc, d, i) => acc + Number(d) * (i % 2 ? 3 : 1),
    0,
  )
  return digits + String((10 - (sum % 10)) % 10)
}

// Ids follow the order in which garments were recorded, not their location, so
// shuffle before numbering: newest-first lists then show a realistic mix.
for (let i = drafts.length - 1; i > 0; i--) {
  const j = int(0, i)
  ;[drafts[i], drafts[j]] = [drafts[j], drafts[i]]
}

const createdDates = drafts.map(() => date()).sort()

export const initialItems: ResolvedClothingItem[] = drafts.map((draft, i) => {
  const id = i + 1
  // id 217 is pinned to have a barcode so demos can rely on FW-004217
  const hasBarcode = random() > 0.05 || id === 217
  return {
    clothingItem: {
      id,
      ...draft,
      barcode: hasBarcode
        ? `FW-${String(4000 + id).padStart(6, "0")}`
        : undefined,
      manufacturerBarcode:
        random() < 0.3 ? ean13(12_345_000 + id * 37) : undefined,
      metaData: metaData(createdDates[i]),
    },
    location: locations.find((l) => l.id === draft.locationId),
    clothingType: clothingTypes[draft.typeId - 1],
  }
})

export const users: UserAccount[] = (
  [
    ["jbrandt", "Jana", "Brandt", ["USER", "KLEIDERWART", "ADMIN"], true],
    ["jmueller", "Jürgen", "Müller", ["USER", "KLEIDERWART"], true],
    ["aschulze", "Anna-Katharina", "Schulze-Oberländer", ["USER"], true],
    ["bkoehler", "Björn", "Köhler", ["USER"], true],
    ["mhohenstein", "Maximilian", "von Hohenstein", ["USER", "ADMIN"], true],
    ["sweiss", "Sören", "Weiß", ["USER"], false],
  ] as const
).map(([username, firstName, lastName, roles, enabled], i) => ({
  id: i + 1,
  username,
  firstName,
  lastName,
  roles: [...roles],
  enabled,
  metaData: metaData(),
}))

// Mirrors the server's SizeGroupAggregator, including its prefix matching
const sizeGroups: [name: string, alias?: string][] = [
  ["3XS", "XXXS"],
  ["2XS", "XXS"],
  ["XS"],
  ["S"],
  ["M"],
  ["L"],
  ["XL"],
  ["2XL", "XXL"],
  ["3XL", "XXXL"],
  ["4XL", "XXXL"],
]

function groupName(size: string) {
  if (/^[+-]?\d+$/.test(size)) return "#"
  const upper = size.toUpperCase()
  const match = sizeGroups.find(
    ([name, alias]) =>
      upper.startsWith(name) || (alias && upper.startsWith(alias)),
  )
  return match ? match[0] : "Sonstige"
}

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

function groupSizes(sizes: string[]): SizeGroupSummary[] {
  const groups = new Map<string, Map<string, number>>()
  for (const size of sizes) {
    const name = groupName(size)
    const counts = groups.get(name) ?? new Map<string, number>()
    counts.set(size, (counts.get(size) ?? 0) + 1)
    groups.set(name, counts)
  }
  const order = (name: string) => {
    const index = sizeGroups.findIndex(([n]) => n === name)
    return index === -1 ? Number.MAX_SAFE_INTEGER : index
  }
  return [...groups]
    .map(([name, counts]) => ({
      name,
      sizes: [...counts]
        .map(([size, count]) => ({ size, count }))
        .sort((a, b) => compare(a.size, b.size)),
      totalCount: [...counts.values()].reduce((a, b) => a + b, 0),
    }))
    .sort((a, b) => order(a.name) - order(b.name) || compare(a.name, b.name))
}

export function summarizeByType(
  items: ResolvedClothingItem[],
): ClothingTypeSizeSummary[] {
  return clothingTypes.map((type) => {
    const sizes = items
      .filter((item) => item.clothingItem.typeId === type.id)
      .map((item) => item.clothingItem.size)
    return {
      typeId: type.id,
      typeName: type.name,
      sizeGroupSummary: groupSizes(sizes),
      totalCount: sizes.length,
    }
  })
}

export function summarizeByLocation(
  items: ResolvedClothingItem[],
): ClothingLocationSizeSummary[] {
  return locations
    .filter((l) => l.type === "POOL" || l.type === "WAESCHE")
    .map((location) => {
      const here = items.filter(
        (item) => item.clothingItem.locationId === location.id,
      )
      return {
        locationId: location.id,
        locationName: location.name,
        types: summarizeByType(here),
        totalCount: here.length,
      }
    })
}
