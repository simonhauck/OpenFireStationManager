import { test as base, type Page, type Request } from "@playwright/test"
import { OUTPUT_DIR } from "./environment"
import type { Station } from "./station"

interface Fixtures {
  station: Station
  /** Saves a picture of the page as it is now. */
  capture: (name: string) => Promise<void>
}

export const test = base.extend<Fixtures>({
  // biome-ignore lint/correctness/noEmptyPattern: Playwright requires a pattern
  station: async ({}, use) => {
    await use(JSON.parse(process.env.SCREENSHOT_STATION ?? "{}") as Station)
  },

  capture: async ({ page }, use, testInfo) => {
    const project = testInfo.project.name
    const problems = new Set<string>()
    page.on("pageerror", (error) => problems.add(`crash: ${error.message}`))
    page.on("console", (message) => {
      if (message.type() === "error") problems.add(`console: ${message.text()}`)
    })

    const waitForRequests = trackRequests(page)

    await use(async (name) => {
      await settle(page, waitForRequests)
      for (const problem of await page.evaluate(findCutOffContent)) {
        problems.add(`"${name}": ${problem}`)
      }
      await page.screenshot({
        path: `${OUTPUT_DIR}/${project}/${name}.png`,
        fullPage: true,
        animations: "disabled",
      })
    })

    for (const problem of problems) {
      console.log(`⚠ ${project} › ${testInfo.title}: ${problem}`)
    }
  },
})

async function settle(page: Page, waitForRequests: () => Promise<void>) {
  // Until the app has started there are no requests to wait for either.
  await page.getByRole("main").getByRole("heading").first().waitFor()
  await waitForRequests()
  await page.addStyleTag({
    content:
      "[data-testid=tanstack_devtools], .tsqd-parent-container { display: none !important }",
  })
  await page.evaluate(() => document.fonts.ready)
}

/**
 * Returns a function that waits until the app has loaded nothing for a moment.
 * Playwright's "networkidle" only covers the first load, not later wizard steps.
 */
function trackRequests(page: Page) {
  const QUIET_MS = 300
  const open = new Set<Request>()
  let lastChange = Date.now()
  const onEnd = (request: Request) => {
    open.delete(request)
    lastChange = Date.now()
  }
  page.on("request", (request) => {
    // The dev tools keep connections open for good.
    if (!new URL(request.url()).pathname.startsWith("/api/")) return
    open.add(request)
    lastChange = Date.now()
  })
  page.on("requestfinished", onEnd)
  page.on("requestfailed", onEnd)

  return async () => {
    lastChange = Date.now()
    while (open.size > 0 || Date.now() - lastChange < QUIET_MS) {
      await page.waitForTimeout(50)
    }
  }
}

/** Runs in the browser: what only becomes visible by scrolling sideways. */
function findCutOffContent(): string[] {
  const problems: string[] = []
  const pageOverflow = document.documentElement.scrollWidth - window.innerWidth
  if (pageOverflow > 0) {
    problems.push(`the page scrolls sideways by ${pageOverflow} px`)
  }
  for (const table of document.querySelectorAll("table")) {
    let box = table.parentElement
    while (box && getComputedStyle(box).overflowX === "visible") {
      box = box.parentElement
    }
    const overflow = box ? box.scrollWidth - box.clientWidth : 0
    if (box !== document.documentElement && overflow > 1) {
      problems.push(`a table is cut off by ${overflow} px`)
    }
  }
  return problems
}
