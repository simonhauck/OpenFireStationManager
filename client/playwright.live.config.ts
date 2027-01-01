import { defineConfig } from "@playwright/test"
import type { Fixtures } from "./tests/screenshots/capture"
import {
  AUTH_FILES,
  LIVE_URL,
  OUTPUT_DIR,
} from "./tests/screenshots/environment"
import { BROWSER, SCREENS } from "./tests/screenshots/screens"

/**
 * Takes pictures of an app that is already running, with its own data; see
 * "Pictures of a running app" in AGENTS.md.
 */
export default defineConfig<Fixtures>({
  testDir: "./tests/screenshots",
  testMatch: "*.live.ts",
  outputDir: "./test-results/live",
  globalSetup: "./tests/screenshots/live-setup.ts",
  fullyParallel: true,
  reporter: "line",
  use: {
    ...BROWSER,
    baseURL: LIVE_URL,
    storageState: AUTH_FILES.live,
    pictureDir: `${OUTPUT_DIR}/live`,
  },
  projects: SCREENS,
})
