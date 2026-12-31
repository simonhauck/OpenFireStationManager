import { installMockApi } from "@lab/mock/api"

/**
 * Runs before any production module: openapi-fetch captures `fetch` when the
 * API client module is evaluated.
 */
installMockApi()

/**
 * Storage throws in sandboxed preview panes and would leak lab settings into a
 * real origin, so the frame always gets an in-memory one.
 */
if (window.__LAB_FRAME__) {
  const values = new Map<string, string>([["theme", window.__LAB_FRAME__.mode]])
  const storage: Storage = {
    get length() {
      return values.size
    },
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => [...values.keys()][index] ?? null,
    removeItem: (key) => void values.delete(key),
    setItem: (key, value) => void values.set(key, String(value)),
  }
  Object.defineProperty(window, "localStorage", { value: storage })
  Object.defineProperty(window, "sessionStorage", { value: storage })
}
