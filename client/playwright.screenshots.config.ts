import { defineConfig, devices } from "@playwright/test"
import { API_URL, CLIENT_URL, DATABASE } from "./tests/screenshots/environment"

const COMPOSE = "docker compose -f ../infrastructure/local/docker-compose.yml"
const PSQL = `${COMPOSE} exec -T postgres psql -q -U postgres`

/**
 * Takes a picture of every page; see "Screenshots" in AGENTS.md.
 *
 * It starts its own server on its own ports with a fresh database, so it never
 * touches the data of a running development server.
 */
export default defineConfig({
  testDir: "./tests/screenshots",
  testMatch: "*.shots.ts",
  outputDir: "./test-results/screenshots",
  globalSetup: "./tests/screenshots/global-setup.ts",
  fullyParallel: true,
  reporter: "line",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: CLIENT_URL,
    locale: "de-DE",
    contextOptions: { reducedMotion: "reduce" },
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 900 } } },
    {
      name: "desktop-dark",
      use: { viewport: { width: 1280, height: 900 }, colorScheme: "dark" },
    },
    {
      name: "tablet",
      use: { viewport: { width: 820, height: 1180 }, hasTouch: true },
    },
    {
      name: "phone",
      use: { viewport: { width: 390, height: 844 }, hasTouch: true },
    },
    {
      name: "phone-dark",
      use: {
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        colorScheme: "dark",
      },
    },
    // The narrowest screen that is supported.
    {
      name: "phone-small",
      use: { viewport: { width: 360, height: 740 }, hasTouch: true },
    },
  ],
  webServer: [
    {
      command: [
        `${COMPOSE} up -d --no-recreate --wait`,
        `${PSQL} -c "DROP DATABASE IF EXISTS ${DATABASE} WITH (FORCE)" -c "CREATE DATABASE ${DATABASE}"`,
        "cd .. && ./gradlew server:bootRun",
      ].join(" && "),
      env: {
        SPRING_PROFILES_ACTIVE: "test",
        SERVER_PORT: new URL(API_URL).port,
        DB_URL: `jdbc:postgresql://localhost:5432/${DATABASE}?user=postgres&password=postgres`,
      },
      url: `${API_URL}/api/public/auth/me`,
      // Another server on this port could be using a database that matters.
      reuseExistingServer: false,
      timeout: 180_000,
    },
    {
      command: `npx vite dev --port ${new URL(CLIENT_URL).port} --strictPort`,
      env: { API_PROXY_TARGET: API_URL },
      url: CLIENT_URL,
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
})
