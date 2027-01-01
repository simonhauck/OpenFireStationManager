import { useMediaQuery } from "@astryxdesign/core/hooks"

/** Matches Tailwind's range below `md`. */
export function useIsPhone(): boolean {
  return useMediaQuery("(max-width: 767px)")
}

/** Matches Tailwind's range below `lg`: phones and upright tablets. */
export function useIsBelowDesktop(): boolean {
  return useMediaQuery("(max-width: 1023px)")
}
