import type { QueryClient } from "@tanstack/react-query"
import { hashKey, useQueryClient } from "@tanstack/react-query"
import { useEffect } from "react"

import { fetchFreshSession } from "#/api/auth.queries"
import { loginUrl } from "#/api/auth.utils"
import { queryKeys } from "#/api/queryKeys"

/** Never settles, so that nothing renders or starts while the browser navigates away. */
export function redirectToLogin(redirect: string): Promise<never> {
  window.location.replace(loginUrl(redirect))
  return new Promise<never>(() => {})
}

interface SessionCheckContext {
  context: { queryClient: QueryClient }
  location: { href: string }
  preload: boolean
}

/** `beforeLoad` for the wizards, so that the session does not expire halfway through. */
export async function requireFreshSession({
  context,
  location,
  preload,
}: SessionCheckContext): Promise<void> {
  if (preload) return
  const session = await fetchFreshSession(context.queryClient)
  if (!session.authenticated) {
    await redirectToLogin(location.href)
  }
}

/**
 * Signs in again when the session has expired. Checks when the tab becomes visible (a tablet wakes
 * up) and when loading data fails (a terminal whose tab is always visible).
 */
export function useSessionRecheck(): void {
  const queryClient = useQueryClient()

  useEffect(() => {
    async function recheck() {
      try {
        const session = await fetchFreshSession(queryClient)
        if (!session.authenticated) {
          const { pathname, search, hash } = window.location
          await redirectToLogin(`${pathname}${search}${hash}`)
        }
      } catch {
        // Offline: keep the page.
      }
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void recheck()
    }
    document.addEventListener("visibilitychange", onVisibilityChange)

    const sessionQueryHash = hashKey(queryKeys.me())
    const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
      if (event.type !== "updated") return
      if (event.query.queryHash === sessionQueryHash) return
      const { action } = event
      const isFirstFailure =
        action.type === "failed" && action.failureCount === 1
      if (isFirstFailure || action.type === "error") void recheck()
    })

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange)
      unsubscribe()
    }
  }, [queryClient])
}
