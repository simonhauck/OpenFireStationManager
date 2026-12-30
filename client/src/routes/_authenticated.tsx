import { useQuery } from "@tanstack/react-query"
import { createFileRoute, Outlet } from "@tanstack/react-router"

import { meQuery } from "#/api/auth.queries"
import { redirectToLogin, useSessionRecheck } from "#/api/session"
import NoAccessPage from "#/components/NoAccessPage"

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
  const { data } = useQuery(meQuery())
  const user = data?.user

  if (data?.authenticated && user && user.roles.length === 0) {
    const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ")
    return <NoAccessPage fullName={fullName || user.username} />
  }

  return <Outlet />
}
