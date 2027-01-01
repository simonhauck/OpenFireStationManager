import { createFileRoute } from "@tanstack/react-router"

import Dashboard from "#/dashboard/components/Dashboard"

// The pool stock is part of the start page; this address stays for bookmarks.
export const Route = createFileRoute("/_authenticated/pool-clothing/")({
  component: Dashboard,
})
