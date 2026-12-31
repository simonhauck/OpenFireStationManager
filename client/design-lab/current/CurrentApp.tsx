import { LayerProvider } from "@astryxdesign/core/Layer"
import { getLabState, patchLabState, useLabState } from "@lab/frame/labStore"
import { screenForPath, screenPath } from "@lab/protocol"
import { type QueryClient, QueryClientProvider } from "@tanstack/react-query"
import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { routeTree } from "#/routeTree.gen"
import { AppThemeProvider, useThemeMode } from "#/theme/AppThemeProvider"

/** Keeps the production theme toggle and the lab switcher in step. */
function ModeSync() {
  const { mode } = useLabState()
  const theme = useThemeMode()
  useEffect(() => {
    if (theme.mode !== mode) theme.toggleMode()
    // Only the switcher drives this direction.
    // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  }, [mode])
  useEffect(() => {
    patchLabState({ mode: theme.mode })
  }, [theme.mode])
  return null
}

/**
 * The unmodified production app: real route tree, pages, theme and styles, on
 * a memory history and a mocked API. Mirrors src/main.tsx.
 */
export function CurrentApp({ queryClient }: { queryClient: QueryClient }) {
  const { screen } = useLabState()
  const [router] = useState(() => {
    window.localStorage.setItem("theme", getLabState().mode)
    return createRouter({
      routeTree,
      history: createMemoryHistory({
        initialEntries: [screenPath(getLabState().screen)],
      }),
      context: { queryClient },
    })
  })

  useEffect(() => {
    const current = screenForPath(router.state.location.href)
    if (current !== screen) void router.navigate({ href: screenPath(screen) })
  }, [router, screen])

  useEffect(
    () =>
      router.subscribe("onResolved", ({ toLocation }) => {
        const next = screenForPath(toLocation.href)
        if (next) patchLabState({ screen: next })
      }),
    [router],
  )

  return (
    <QueryClientProvider client={queryClient}>
      <AppThemeProvider>
        <ModeSync />
        <LayerProvider>
          <RouterProvider router={router as never} />
        </LayerProvider>
      </AppThemeProvider>
    </QueryClientProvider>
  )
}
