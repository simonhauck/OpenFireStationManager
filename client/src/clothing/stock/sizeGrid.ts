import type { SizeStock } from "./stock"

export interface SizeGrid {
  /** The numbers after the dash, ascending. */
  columns: number[]
  rows: SizeGridRow[]
}

export interface SizeGridRow {
  letter: string
  /** One per column; undefined where the station owns no such size. */
  cells: (SizeStock | undefined)[]
}

export interface ArrangedSizes {
  grid?: SizeGrid
  /** Sizes that do not fit into the grid, or all of them without one. */
  others: SizeStock[]
}

/** "L-2", "2XL-0", "XXL-3" */
const TWO_PART_SIZE = /^(\d?X*[SML])-(\d+)$/i

/**
 * Arranges sizes such as "L-2" by letter and number. Types that mostly use
 * simple sizes ("52", "XL") get no grid. Expects sizes in reading order.
 */
export function arrangeSizes(sizes: SizeStock[]): ArrangedSizes {
  const rows = new Map<string, Map<number, SizeStock>>()
  const columns = new Set<number>()
  const others: SizeStock[] = []

  for (const stock of sizes) {
    const match = TWO_PART_SIZE.exec(stock.size.trim())
    if (match === null) {
      others.push(stock)
      continue
    }
    const letter = match[1].toUpperCase()
    const column = Number(match[2])
    const row = rows.get(letter) ?? new Map<number, SizeStock>()
    // "l-2" and "L-2" are the same size, typed differently.
    const count = (row.get(column)?.count ?? 0) + stock.count
    row.set(column, { size: `${letter}-${column}`, count })
    rows.set(letter, row)
    columns.add(column)
  }

  const isMostlyTwoPart = sizes.length - others.length > others.length
  if (!isMostlyTwoPart || columns.size < 2) return { others: sizes }

  const sortedColumns = [...columns].sort((a, b) => a - b)
  return {
    grid: {
      columns: sortedColumns,
      rows: [...rows].map(([letter, row]) => ({
        letter,
        cells: sortedColumns.map((column) => row.get(column)),
      })),
    },
    others,
  }
}
