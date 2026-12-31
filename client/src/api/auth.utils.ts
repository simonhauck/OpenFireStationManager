import type { paths } from "#/api/schema"
import type { UserRole } from "#/users/model/user.ts"

export const LOGIN_ENTRY_POINT = "/api/public/auth/login" satisfies keyof paths

export const LOGOUT_ENDPOINT = "/api/public/auth/logout" satisfies keyof paths

/**
 * Returns true if the user has at least one of the required roles.
 * ADMIN always passes regardless of requiredRoles.
 */
export function hasRequiredRole(
  userRoles: UserRole[],
  requiredRoles: UserRole[],
): boolean {
  if (userRoles.includes("ADMIN")) return true
  return requiredRoles.some((role) => userRoles.includes(role))
}

export function loginUrl(redirect?: string): string {
  if (!redirect) return LOGIN_ENTRY_POINT
  return `${LOGIN_ENTRY_POINT}?redirect=${encodeURIComponent(redirect)}`
}
