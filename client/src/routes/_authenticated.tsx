import { createFileRoute, Outlet } from "@tanstack/react-router"

import { meQuery } from "#/api/auth.queries"
import { redirectToLogin, useSessionRecheck } from "#/api/session"

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ context, location, preload }) => {
    const data = await context.queryClient.ensureQueryData(meQuery())
    if (!data.authenticated && !preload) {
      await redirectToLogin(location.href)
    }
  },
  component: AuthenticatedLayout,
})

function AuthenticatedLayout() {
  useSessionRecheck()
  return <Outlet />
}
