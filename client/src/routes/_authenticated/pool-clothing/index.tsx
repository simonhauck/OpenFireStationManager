import { createFileRoute } from "@tanstack/react-router"

import Dashboard from "#/dashboard/components/Dashboard"

// The same page as /dashboard; this address stays for bookmarks.
export const Route = createFileRoute("/_authenticated/pool-clothing/")({
  component: Dashboard,
})
