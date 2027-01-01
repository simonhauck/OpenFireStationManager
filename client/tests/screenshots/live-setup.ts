import { chromium } from "@playwright/test"
import { KeycloakLoginPage } from "../pages/KeycloakLoginPage"
import { AUTH_FILES, LIVE_URL } from "./environment"

const TIMEOUT_MS = 15_000

/** Signs in like a person, because a normal server has no test endpoints. */
export default async function liveSetup() {
  const username = process.env.APP_USER ?? "admin"
  const password = process.env.APP_PASSWORD ?? username

  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    page.setDefaultTimeout(TIMEOUT_MS)
    await page.goto(`${LIVE_URL}/dashboard`).catch(() => {
      throw new Error(`No app is running at ${LIVE_URL}.`)
    })

    await new KeycloakLoginPage(page).login(username, password)
    await page.waitForURL(`${LIVE_URL}/dashboard`).catch(() => {
      throw new Error(
        `Could not sign in as "${username}" at ${new URL(page.url()).origin}.`,
      )
    })
    await page.context().storageState({ path: AUTH_FILES.live })
  } finally {
    await browser.close()
  }
}
