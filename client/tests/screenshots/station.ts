import type { APIRequestContext } from "@playwright/test"
import {
  type ClothingItem,
  type ClothingLocation,
  seedClothingItem,
  seedClothingLocation,
  seedClothingType,
  seedMember,
} from "../api/seeding"

/** What the pages need to know about the sample data. */
export interface Station {
  typeId: number
  itemId: number
  poolId: number
  memberId: number
  lockerName: string
  laundryName: string
  poolName: string
  poolBarcodes: string[]
  lockerBarcodes: string[]
}

// Long names, many sizes and missing values are on purpose: they show what
// breaks a layout.
const TYPES = [
  {
    name: "Einsatzjacke HuPF Teil 1",
    sizes: [
      ...["S-0", "S-1", "M-0", "M-1", "M-2", "M-4", "L-1", "L-2", "L-3"],
      ...["XL-2", "XL-5", "2XL-3", "4XL-2", "2XL SOGR-12cm Arm", "?"],
    ],
  },
  { name: "Einsatzüberhose HuPF Teil 4", sizes: ["48", "50", "52", "58"] },
  {
    name: "Feuerwehrschutzhandschuhe Technische Hilfeleistung",
    sizes: ["8", "9", "10", "11"],
  },
  { name: "Feuerwehrstiefel", sizes: ["38", "42", "43", "45"] },
  { name: "Flammschutzhaube", sizes: ["Einheitsgröße"] },
  { name: "Poloshirt Dienstkleidung", sizes: ["S", "M", "L", "XL", "3XL"] },
]

const MEMBERS = [
  "Ayşe Yıldırım",
  "Christian-Alexander Obermüller",
  "Florian Meier",
  "Jan-Philipp Vogelsang",
  "Julia Krause",
  "Kevin Böhm",
  "Konstantin Graf zu Löwenfels",
  "Lea Becker",
  "Niklas Schröder",
  "Sophie Hartmann",
  "Sören Weiß",
  "Till Haas",
]

const LOCKER_COUNT = 30

/** Fills an empty database with the same small fire station every time. */
export async function seedStation(api: APIRequestContext): Promise<Station> {
  const types = await inOrder(TYPES, ({ name }) => seedClothingType(api, name))
  const members = await inOrder(MEMBERS, (name) => seedMember(api, name))

  const pool = await seedClothingLocation(api, {
    name: "Pool Gerätehaus Mitte",
    type: "POOL",
  })
  const secondPool = await seedClothingLocation(api, {
    name: "Pool Lager Obergeschoss",
    type: "POOL",
  })
  const laundry = await seedClothingLocation(api, {
    name: "Wäschekorb Einsatzkleidung",
    type: "WAESCHE",
  })
  const otherLaundry = await seedClothingLocation(api, {
    name: "Externe Reinigung – Abholung dienstags",
    type: "WAESCHE",
  })
  await seedClothingLocation(api, {
    name: "Archiv ausgemusterte Kleidung",
    type: "OTHER",
    onlyVisibleForKleiderwart: true,
  })
  const lockers = await inOrder(range(LOCKER_COUNT), (index) =>
    seedClothingLocation(api, {
      name: `Spind ${String(index + 1).padStart(2, "0")}`,
      type: "PERSONAL",
      memberId: members[index]?.id,
      comment: index === 2 ? "Schloss klemmt" : undefined,
    }),
  )

  let itemCount = 0
  const fill = (location: ClothingLocation | undefined, perType: number) =>
    inOrder(
      TYPES.flatMap(({ sizes }, typeIndex) =>
        range(perType).map((n) => ({
          typeId: types[typeIndex].id,
          size: sizes[(typeIndex + n * 2 + itemCount) % sizes.length],
        })),
      ),
      (item) => {
        itemCount++
        const number = String(itemCount).padStart(6, "0")
        return seedClothingItem(api, {
          ...item,
          // Every seventh piece has no barcode of its own.
          barcode: itemCount % 7 === 0 ? undefined : `FW-${number}`,
          manufacturerBarcode:
            itemCount % 3 === 0 ? `4006381${number}` : undefined,
          locationId: location?.id,
        })
      },
    )

  const poolItems = await fill(pool, 5)
  await fill(secondPool, 2)
  await fill(laundry, 2)
  await fill(otherLaundry, 1)
  await fill(undefined, 1)
  const lockerItems = await inOrder(lockers, (locker) => fill(locker, 1))

  return {
    typeId: types[0].id,
    itemId: poolItems[0].id,
    poolId: pool.id,
    memberId: members[0].id,
    lockerName: lockers[0].name,
    laundryName: laundry.name,
    poolName: pool.name,
    poolBarcodes: barcodesOf(poolItems),
    lockerBarcodes: barcodesOf(lockerItems[0]),
  }
}

function barcodesOf(items: ClothingItem[]) {
  return items.flatMap(({ barcode }) => (barcode ? [barcode] : []))
}

function range(length: number) {
  return Array.from({ length }, (_, index) => index)
}

/** One after the other, because the lists are sorted by ID. */
async function inOrder<T, R>(
  values: T[],
  create: (value: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = []
  for (const value of values) results.push(await create(value))
  return results
}
