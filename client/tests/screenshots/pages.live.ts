import { APP_URL, test } from "./live"

const addresses = (process.env.PAGES ?? "").split(/\s+/).filter(Boolean)

for (const address of new Set(addresses)) {
  const { pathname, search } = new URL(address, APP_URL)
  const name =
    `${pathname}${search}`
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "") || "start"

  test(name, async ({ page, capture }) => {
    await page.goto(`${pathname}${search}`)
    await capture(name)
  })
}
