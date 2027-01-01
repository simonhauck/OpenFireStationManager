import { defineConfig } from "@playwright/test"
import { APP_URL, LIVE_AUTH_FILE } from "./tests/screenshots/live"
import { BROWSER, SCREENS } from "./tests/screenshots/screens"

/**
 * Takes pictures of an app that is already running, with its own data; see
 * "Reproducing a problem in a running app" in AGENTS.md.
 */
export default defineConfig({
  testDir: "./tests/screenshots",
  testMatch: "*.live.ts",
  outputDir: "./test-results/live",
  globalSetup: "./tests/screenshots/live-setup.ts",
  fullyParallel: true,
  reporter: "line",
  use: {
    ...BROWSER,
    baseURL: APP_URL,
    storageState: LIVE_AUTH_FILE,
    // Requests of a service worker would get past the write protection.
    serviceWorkers: "block",
  },
  projects: SCREENS,
})
