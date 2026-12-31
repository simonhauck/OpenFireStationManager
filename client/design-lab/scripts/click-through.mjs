// node design-lab/scripts/click-through.mjs [file]
// Opens the built file over file:// once per window size and uses the switcher bar like a person would.

import { fileURLToPath } from "node:url"
import { chromium } from "playwright"

const file =
  process.argv[2] ??
  fileURLToPath(new URL("../dist/design-lab.html", import.meta.url))
const SIZES = { desktop: [1360, 900], phone: [390, 844], pane: [340, 600] }
const browser = await chromium.launch()
const problems = []
let views = 0

async function run(size) {
  const [width, height] = SIZES[size]
  const page = await browser.newPage({ viewport: { width, height } })
  page.setDefaultTimeout(8000)
  let at = "start"
  const report = (text) => problems.push(`${size} ${at}: ${text}`)
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type())) report(m.text().slice(0, 300))
  })
  page.on("pageerror", (e) => report(e.message))
  page.on("request", (r) => {
    if (/^https?:/.test(r.url())) report(`network request ${r.url()}`)
  })
  await page.goto(`file://${file}`)
  const bar = page.getByRole("toolbar", { name: "Design-Lab" })
  const frame = page.frameLocator("iframe")
  const select = bar.getByLabel("Ansicht")
  const button = (title) => bar.locator(`button[title^="${title}"]`)
  const check = async () => {
    await frame.locator("h1, h2").first().waitFor()
    await page.waitForTimeout(250)
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    )
    if (over > 0) report(`host overflows by ${over}px`)
    const text = await frame.locator("body").innerText()
    if (text.trim().length < 40) report("page is almost empty")
    if (/Something went wrong|Not Found/i.test(text)) report("error page")
    views++
  }
  const variants = bar.locator("fieldset button")
  const screens = await select
    .locator("option")
    .evaluateAll((options) => options.map((o) => o.value))
  for (const screen of screens) {
    await select.selectOption(screen)
    for (let i = 0; i < (await variants.count()); i++) {
      at = `${screen} variant ${i}`
      await variants.nth(i).click()
      await check()
      if ((await select.inputValue()) !== screen) report("screen was not kept")
      if ((await variants.nth(i).getAttribute("aria-pressed")) !== "true")
        report("variant not marked")
    }
  }
  for (let i = 0; i < (await variants.count()); i++) {
    await variants.nth(i).click()
    for (const title of ["Hell / Dunkel", "Leere Datenbank", "In Telefon"]) {
      if (!(await button(title).isVisible())) continue
      at = `${title} variant ${i}`
      for (const pressed of ["true", "false"]) {
        await button(title).click()
        if ((await button(title).getAttribute("aria-pressed")) !== pressed)
          report("toggle did not switch")
        await check()
      }
    }
  }
  await page.close()
}

await Promise.all(
  Object.keys(SIZES).map((size) =>
    run(size).catch((e) => problems.push(`${size}: ${e.message}`)),
  ),
)
await browser.close()
console.log(`${views} views, ${problems.length} problems`)
for (const problem of problems) console.log(`- ${problem}`)
process.exit(problems.length > 0 ? 1 : 0)
