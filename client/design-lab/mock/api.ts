import type { ResolvedClothingItem } from "#/clothing/model/clothingItems"
import type { ClothingTypeImageMetadata } from "#/clothing/model/clothingType"
import {
  clothingTypes,
  initialItems,
  locations,
  members,
  summarizeByLocation,
  summarizeByType,
  users,
} from "./data"

const LATENCY_MS = 80

let items = structuredClone(initialItems)
let empty = false

export const mockStore = {
  getItems: (): ResolvedClothingItem[] => (empty ? [] : items),
  reset() {
    items = structuredClone(initialItems)
    empty = false
  },
  setEmpty(value: boolean) {
    empty = value
  },
}

function picture(label: string, color: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320"><rect width="480" height="320" fill="${color}"/><text x="240" y="170" font-family="sans-serif" font-size="28" fill="white" text-anchor="middle">${label}</text></svg>`
}

const images = [
  { typeId: 1, id: 1, svg: picture("Einsatzjacke: Etikett", "#7a1f1f") },
  { typeId: 5, id: 2, svg: picture("Stiefel: Etikett", "#27364a") },
]

const metadataFor = (typeId: number): ClothingTypeImageMetadata[] =>
  images
    .filter((image) => image.typeId === typeId)
    .map((image) => ({
      id: image.id,
      contentType: "image/svg+xml",
      fileSize: image.svg.length,
    }))

/** `<img src>` does not go through fetch, so use this data URL under the mock. */
export function mockImageUrl(typeId: number, imageId: number) {
  const image = images.find((i) => i.typeId === typeId && i.id === imageId)
  return image
    ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(image.svg)}`
    : undefined
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type":
        status < 400 ? "application/json" : "application/problem+json",
    },
  })

const problem = (status: number, detail: string) =>
  json({ type: "about:blank", title: "Fehler", status, detail }, status)

const noContent = () => new Response(null, { status: 204 })

function move(ids: number[], locationId: number) {
  const location = locations.find((l) => l.id === locationId)
  items = items.map((item) =>
    ids.includes(item.clothingItem.id)
      ? {
          ...item,
          location,
          clothingItem: { ...item.clothingItem, locationId },
        }
      : item,
  )
}

type Checkout = {
  targetLocationId?: number
  returnLocationId?: number
  takeItemIds: number[]
  returnItemIds: number[]
}

function checkout(body: Checkout) {
  const typeOf = (id: number) => locations.find((l) => l.id === id)?.type
  const { targetLocationId: target, returnLocationId: back } = body
  const known = [...body.takeItemIds, ...body.returnItemIds].every((id) =>
    items.some((item) => item.clothingItem.id === id),
  )
  if (!known) return problem(404, "Clothing item not found")
  if (target !== undefined && typeOf(target) !== "PERSONAL") {
    return problem(400, "Ziel der Ausgabe muss ein Spind sein.")
  }
  if (back !== undefined && !["POOL", "WAESCHE"].includes(typeOf(back) ?? "")) {
    return problem(400, "Rückgabe ist nur in Pool oder Wäsche möglich.")
  }
  if (target !== undefined) move(body.takeItemIds, target)
  if (back !== undefined) move(body.returnItemIds, back)
  return json({ batchId: crypto.randomUUID() })
}

async function handle(
  method: string,
  url: URL,
  readBody: () => Promise<unknown>,
): Promise<Response> {
  const path = url.pathname.slice(url.pathname.indexOf("/api/") + 4)
  const all = mockStore.getItems()
  let match: RegExpMatchArray | null

  if (method === "POST" && path === "/clothing/checkouts") {
    return checkout((await readBody()) as Checkout)
  }

  match = path.match(/^\/clothing\/items\/(\d+)$/)
  if (method === "DELETE" && match) {
    const id = Number(match[1])
    if (!items.some((item) => item.clothingItem.id === id)) {
      return problem(404, `Clothing item not found for id: ${id}`)
    }
    items = items.filter((item) => item.clothingItem.id !== id)
    return noContent()
  }

  if (method === "GET") {
    switch (path) {
      case "/public/auth/me":
        return json({ authenticated: true, user: users[0] })
      case "/clothing/items":
        return json(all)
      case "/clothing/items/search": {
        const q = (url.searchParams.get("q") ?? "").toLowerCase()
        const limit = Math.min(Number(url.searchParams.get("limit") ?? 50), 50)
        const hits = all.filter(({ clothingItem, clothingType }) =>
          [
            clothingType.name,
            clothingItem.size,
            clothingItem.barcode,
            clothingItem.manufacturerBarcode,
          ].some((value) => value?.toLowerCase().includes(q)),
        )
        return json(hits.slice(0, limit))
      }
      case "/clothing/locations":
        return json(locations)
      case "/members":
        return json(empty ? [] : members)
      case "/clothing/types":
        return json(clothingTypes)
      case "/clothing/types/barcode-images":
        return json(
          clothingTypes
            .filter((type) => metadataFor(type.id).length > 0)
            .map((type) => ({
              typeId: type.id,
              typeName: type.name,
              images: metadataFor(type.id),
            })),
        )
      case "/clothing/overview/dashboard/location":
        return json(empty ? [] : summarizeByLocation(all))
      case "/clothing/overview/summary/type":
        return json(empty ? [] : summarizeByType(all))
      case "/admin/users":
        return json(users)
      case "/admin/impressum/exists":
      case "/public/impressum/exists":
      case "/admin/privacy-policy/exists":
      case "/public/privacy-policy/exists":
        return json({ exists: true })
      case "/admin/impressum":
      case "/public/impressum":
        return json({
          name: "Freiwillige Feuerwehr Musterstadt",
          address: "Florianstraße 1, 12345 Musterstadt",
          contactEmail: "info@feuerwehr-musterstadt.example",
          phone: "01234 567890",
        })
      case "/admin/privacy-policy":
        return json({
          fileName: "datenschutz.pdf",
          contentType: "application/pdf",
          fileSize: 184_320,
          uploadedAt: "2026-03-14T09:00:00Z",
        })
    }

    match = path.match(/^\/clothing\/items\/by-barcode\/([^/]+)$/)
    if (match) {
      const code = decodeURIComponent(match[1])
      const item = all.find(
        ({ clothingItem }) =>
          clothingItem.barcode === code ||
          clothingItem.manufacturerBarcode === code,
      )
      return item
        ? json(item)
        : problem(404, `Item not found for barcode: ${code}`)
    }

    match = path.match(/^\/clothing\/locations\/(\d+)\/items$/)
    if (match) {
      const id = Number(match[1])
      return json(all.filter((item) => item.clothingItem.locationId === id))
    }

    match = path.match(/^\/clothing\/types\/(\d+)\/images(?:\/(\d+))?$/)
    if (match) {
      const typeId = Number(match[1])
      if (!match[2]) return json(metadataFor(typeId))
      const image = images.find(
        (i) => i.typeId === typeId && i.id === Number(match?.[2]),
      )
      if (image) {
        return new Response(image.svg, {
          headers: { "Content-Type": "image/svg+xml" },
        })
      }
    }
  }

  console.warn(`[mock api] unhandled ${method} ${url.pathname}`)
  return problem(404, `Mock: ${method} ${url.pathname} ist nicht implementiert`)
}

let installed = false

/**
 * Must run before `#/api/client` is evaluated: openapi-fetch captures
 * `globalThis.fetch` when the client is created.
 */
export function installMockApi() {
  if (installed) return
  installed = true
  const realFetch = globalThis.fetch.bind(globalThis)

  globalThis.fetch = async (input, init) => {
    const request = input instanceof Request ? input : undefined
    const href = request?.url ?? String(input)
    if (!href.includes("/api/")) return realFetch(input, init)

    await new Promise((resolve) => setTimeout(resolve, LATENCY_MS))
    return handle(
      (init?.method ?? request?.method ?? "GET").toUpperCase(),
      new URL(href, "http://mock.local"),
      async () =>
        request ? request.clone().json() : JSON.parse(String(init?.body)),
    )
  }
}
