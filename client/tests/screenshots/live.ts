import { test as base } from "./capture"
import { OUTPUT_DIR } from "./environment"

export const APP_URL = process.env.APP_URL ?? "http://localhost:3000"
export const LIVE_AUTH_FILE = "playwright/.auth/live.json"

const READING_METHODS = ["GET", "HEAD", "OPTIONS"]

/** For a running app with data that matters: nothing is changed by accident. */
export const test = base.extend({
  pictureDir: `${OUTPUT_DIR}/live`,

  context: async ({ context }, use) => {
    if (process.env.ALLOW_CHANGES !== "1") {
      await context.route("**/api/**", (route) => {
        const request = route.request()
        if (READING_METHODS.includes(request.method())) return route.fallback()
        console.log(`⚠ blocked: ${request.method()} ${request.url()}`)
        return route.abort()
      })
    }
    await use(context)
  },
})
