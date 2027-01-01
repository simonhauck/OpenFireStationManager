import { useQuery } from "@tanstack/react-query"

import { meQuery } from "#/api/auth.queries"

/** The signed-in user as the UI needs it; roles are empty while loading. */
export function useCurrentUser() {
  const { data, isError } = useQuery(meQuery())
  const user = data?.user

  return {
    isAuthenticated: data?.authenticated === true && !isError,
    username: user?.username,
    firstName: user?.firstName ?? user?.username,
    fullName:
      [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
      (user?.username ?? ""),
    roles: user?.roles ?? [],
  }
}
