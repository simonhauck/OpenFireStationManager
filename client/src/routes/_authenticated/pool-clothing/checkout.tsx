import { createFileRoute } from "@tanstack/react-router"
import { requireFreshSession } from "#/api/session"
import CheckoutPage from "#/clothing/checkout/combined/CheckoutPage"

export const Route = createFileRoute("/_authenticated/pool-clothing/checkout")({
  beforeLoad: requireFreshSession,
  component: CheckoutPage,
})
