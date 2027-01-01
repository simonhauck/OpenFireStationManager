const LETTER_ORDER = [
  "XXXS",
  "3XS",
  "XXS",
  "2XS",
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "2XL",
  "XXXL",
  "3XL",
  "XXXXL",
  "4XL",
  "5XL",
]

/** Orders sizes the way people read them: XS to 5XL first, then numbers. */
export function compareSizes(a: string, b: string): number {
  return (
    letterRank(a) - letterRank(b) ||
    Number(hasAddition(a)) - Number(hasAddition(b)) ||
    a.localeCompare(b, "de", { numeric: true })
  )
}

/** "M lang" and "M SOGR-7cm Arm" follow the regular sizes of their letter. */
function hasAddition(size: string): boolean {
  return /\s/.test(size.trim())
}

/** "XL/56" and "XL lang" rank like "XL"; anything else comes last. */
function letterRank(size: string): number {
  const base = size.split(/[ /-]/)[0]?.toUpperCase() ?? ""
  const index = LETTER_ORDER.indexOf(base)
  return index === -1 ? LETTER_ORDER.length : index
}
