import type { ReactNode } from "react"

/** Width and outer spacing shared by all regular pages. */
export default function PageFrame({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      {children}
    </div>
  )
}
