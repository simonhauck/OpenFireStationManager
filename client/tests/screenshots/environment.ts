/** Different from the development and E2E ports, so that both can keep running. */
export const API_URL = "http://localhost:8090"
export const CLIENT_URL = "http://localhost:3010"

/** Dropped and created again on every run. */
export const DATABASE = "ofsm_screenshots"

/** Pictures end up in `<OUTPUT_DIR>/<project>/<name>.png`. */
export const OUTPUT_DIR = "screenshots"

export const AUTH_FILES = {
  admin: "playwright/.auth/screenshots-admin.json",
  user: "playwright/.auth/screenshots-user.json",
}
