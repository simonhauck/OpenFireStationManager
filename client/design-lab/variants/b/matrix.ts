import type { TypeStock } from "@lab/shared/useStock"

/** Types whose sizes come from the same system share the matrix columns. */
export interface SizeFamily {
  id: string
  name: string
  /** Column sizes: the union of the sizes of all types in the family. */
  sizes: string[]
  types: TypeStock[]
}

const FAMILY_ORDER = [
  ["letters", "Konfektion"],
  ["combined", "Kombigrößen"],
  ["clothing", "Kleidergrößen"],
  ["shoes", "Schuhgrößen"],
  ["gloves", "Handschuhgrößen"],
  ["onesize", "Einheitsgröße"],
  ["none", "Noch ohne Stücke"],
] as const

type FamilyId = (typeof FAMILY_ORDER)[number][0]

const ONE_SIZE = "Einheitsgröße"

function familyOf(sizes: string[]): FamilyId {
  if (sizes.length === 0) return "none"
  if (sizes.every((size) => size === ONE_SIZE)) return "onesize"
  const numbers = sizes.map(Number).filter((n) => !Number.isNaN(n))
  if (numbers.length === sizes.length) {
    if (Math.max(...numbers) <= 15) return "gloves"
    const steps = numbers.slice(1).map((n, i) => n - (numbers[i] ?? n))
    const isStepOne =
      steps.filter((step) => step === 1).length > steps.length / 2
    return isStepOne ? "shoes" : "clothing"
  }
  return sizes.some((size) => size.includes("/")) ? "combined" : "letters"
}

/**
 * Groups types by size system. Pure: derives everything from the sizes in the
 * data, so a new type lands in the right table without configuration.
 */
export function sizeFamilies(
  types: TypeStock[],
  compare: (a: string, b: string) => number,
): SizeFamily[] {
  return FAMILY_ORDER.flatMap(([id, name]) => {
    const members = types.filter(
      (type) => familyOf(type.sizes.map((s) => s.size)) === id,
    )
    if (members.length === 0) return []
    const sizes = [
      ...new Set(members.flatMap((type) => type.sizes.map((s) => s.size))),
    ].sort(compare)
    return [{ id, name, sizes, types: members }]
  })
}

/** Soft hyphens before common garment words, so long names wrap properly. */
export function hyphenate(name: string): string {
  return name.replace(
    /(?<=\p{L}{4})(?=schutz|handschuh|jacke|überhose|hose|stiefel|haube|weste|kleidung)/giu,
    "\u00AD",
  )
}
