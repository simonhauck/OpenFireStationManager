export const VARIANTS = [
  { id: "current", short: "Aktuell", name: "Aktuell" },
  { id: "a", short: "A", name: "A · Schalter" },
  { id: "rot", short: "A Rot", name: "A · Rot" },
  { id: "b", short: "B", name: "B · Leitstand" },
  { id: "c", short: "C", name: "C · Laufzettel" },
] as const

export type VariantId = (typeof VARIANTS)[number]["id"]

/** Lab screens, keyed to the real application paths they stand for. */
export const SCREENS = [
  { id: "dashboard", name: "Startseite", path: "/dashboard" },
  { id: "pool", name: "Pool Klamotten", path: "/pool-clothing" },
  {
    id: "management",
    name: "Klamotten Management",
    path: "/clothing-management",
  },
  {
    id: "items",
    name: "Kleidungsstücke (Tabelle)",
    path: "/clothing-management/items",
  },
  {
    id: "checkout",
    name: "Klamotten tauschen",
    path: "/pool-clothing/checkout",
  },
  {
    id: "return-wash",
    name: "Rückgabe → Wäsche",
    path: "/pool-clothing/return?returnTarget=WAESCHE",
  },
  {
    id: "return-pool",
    name: "Rückgabe → Pool",
    path: "/pool-clothing/return?returnTarget=POOL",
  },
] as const

export type ScreenId = (typeof SCREENS)[number]["id"]
export type Mode = "light" | "dark"

export interface LabState {
  variant: VariantId
  screen: ScreenId
  mode: Mode
  isEmpty: boolean
}

export type HostMessage =
  | { source: "lab-host"; type: "set"; state: LabState }
  | { source: "lab-host"; type: "scan" }

export type FrameMessage =
  | { source: "lab-frame"; type: "ready" }
  | { source: "lab-frame"; type: "state"; patch: Partial<LabState> }

export function screenPath(id: ScreenId): string {
  return SCREENS.find((s) => s.id === id)?.path ?? "/dashboard"
}

export function screenForPath(path: string): ScreenId | undefined {
  const [pathname, query = ""] = path.split("?")
  if (pathname === "/") return "dashboard"
  if (pathname === "/pool-clothing/return") {
    return query.includes("POOL") ? "return-pool" : "return-wash"
  }
  return SCREENS.find((s) => s.path === pathname)?.id
}

declare global {
  interface Window {
    __LAB_FRAME__?: LabState
  }
}
