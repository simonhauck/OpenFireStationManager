// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook, waitFor } from "@testing-library/react"
import { createElement, type ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { fetchFreshSession } from "#/api/auth.queries"
import { useSessionRecheck } from "./session"

vi.mock("#/api/auth.queries", () => ({ fetchFreshSession: vi.fn() }))

describe("useSessionRecheck", () => {
  afterEach(cleanup)

  it("checks the session once when loading data fails", async () => {
    vi.mocked(fetchFreshSession).mockResolvedValue({
      authenticated: true,
      user: undefined,
    })
    const queryClient = new QueryClient()
    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(QueryClientProvider, { client: queryClient }, children)
    renderHook(() => useSessionRecheck(), { wrapper })

    await queryClient
      .fetchQuery({
        queryKey: ["items"],
        queryFn: () => Promise.reject(new Error("401")),
        retry: false,
      })
      .catch(() => undefined)

    await waitFor(() => expect(fetchFreshSession).toHaveBeenCalledTimes(1))
  })
})
