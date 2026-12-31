import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render } from "@testing-library/react"
import type { ReactNode } from "react"

import { meQuery } from "#/api/auth.queries"
import type { AuthStateResponse } from "#/api/model/auth"
import type { UserRole } from "#/users/model/user.ts"

export const testMetaData = {
  createdAt: "2026-01-01T00:00:00Z",
  createdBy: "System",
  lastModifiedAt: "2026-01-01T00:00:00Z",
  lastModifiedBy: "System",
}

/** A client that only serves data put into its cache and never refetches it. */
export function createTestQueryClient(roles: UserRole[] = ["KLEIDERWART"]) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { staleTime: Number.POSITIVE_INFINITY, retry: false },
    },
  })
  const authState: AuthStateResponse = {
    authenticated: true,
    user: {
      username: "test-user",
      firstName: "Test",
      lastName: "User",
      roles,
      enabled: true,
      id: 1,
      metaData: testMetaData,
    },
  }
  queryClient.setQueryData(meQuery().queryKey, authState)
  return queryClient
}

export function renderWithQueryClient(
  queryClient: QueryClient,
  children: ReactNode,
) {
  return render(
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>,
  )
}
