import { Button } from "@astryxdesign/core/Button"
import { createFileRoute, redirect } from "@tanstack/react-router"

import { fetchFreshSession } from "#/api/auth.queries"
import { loginUrl } from "#/api/auth.utils"
import { redirectToLogin } from "#/api/session"
import PageSection from "#/components/base/PageSection"

interface LoginSearch {
  redirect?: string
  error?: boolean
}

/** Forwards to the provider's sign-in. With `?error` it shows that the last attempt failed. */
export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): LoginSearch => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
    error: search.error !== undefined ? true : undefined,
  }),
  beforeLoad: async ({ context, search, preload }) => {
    if (preload) return

    const session = await fetchFreshSession(context.queryClient)
    if (session.authenticated) {
      throw redirect({ to: "/dashboard" })
    }
    if (search.error) return
    await redirectToLogin(search.redirect ?? "/dashboard")
  },
  component: Login,
})

function Login() {
  const { redirect: redirectTo } = Route.useSearch()

  return (
    <PageSection
      title="Anmeldung fehlgeschlagen"
      subtitle="Die Anmeldung wurde abgebrochen oder ist fehlgeschlagen. Bitte versuche es erneut."
    >
      <div>
        <Button
          label="Erneut anmelden"
          variant="primary"
          size="lg"
          href={loginUrl(redirectTo ?? "/dashboard")}
        />
      </div>
    </PageSection>
  )
}
