import { countLabel } from "#/lib/countLabel"
import { cn } from "#/lib/utils"
import type { SizeGrid } from "./sizeGrid"
import type { SizeStock } from "./stock"

interface SizeGridTableProps {
  label: string
  grid: SizeGrid
}

/** Letters down, numbers across, so that every size has a fixed place. */
export default function SizeGridTable({ label, grid }: SizeGridTableProps) {
  return (
    <table
      aria-label={label}
      className="w-full table-fixed md:w-auto md:self-start border-separate border-spacing-1 text-center tabular-nums"
    >
      <thead>
        <tr>
          <th scope="col" className="w-12">
            <span className="sr-only">Größe</span>
          </th>
          {grid.columns.map((column) => (
            <th
              key={column}
              scope="col"
              className="text-secondary text-sm font-semibold md:w-14 lg:w-20"
            >
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {grid.rows.map(({ letter, cells }) => (
          <tr key={letter}>
            <th
              scope="row"
              className="font-heading text-left text-xl font-bold"
            >
              {letter}
            </th>
            {cells.map((stock, index) => (
              <SizeCell key={grid.columns[index]} stock={stock} />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Blank when the station owns no such size; "0" when none is left here. */
function SizeCell({ stock }: { stock: SizeStock | undefined }) {
  if (stock === undefined) return <td className="h-10" />

  return (
    <td
      title={`Größe ${stock.size}: ${countLabel(stock.count)}`}
      className={cn(
        "h-10 rounded-md border",
        stock.count === 0
          ? "border-border text-secondary border-dashed text-sm"
          : "bg-muted text-primary font-heading border-transparent text-xl font-bold",
      )}
    >
      {stock.count}
    </td>
  )
}
