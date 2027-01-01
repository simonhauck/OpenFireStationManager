import { Skeleton } from "@astryxdesign/core/Skeleton"

const ROWS = [0, 1, 2, 3]

interface ListSkeletonProps {
  label?: string
}

/** Placeholder rows while a list or table loads. */
export default function ListSkeleton({
  label = "Wird geladen...",
}: ListSkeletonProps) {
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-3">
      <span className="sr-only">{label}</span>
      {ROWS.map((row) => (
        <Skeleton key={row} height={84} index={row} />
      ))}
    </div>
  )
}
