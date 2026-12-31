// node design-lab/scripts/shoot.mjs --variants=a,b --screens=items --modes=light --widths=desktop,phone [--steps] [--out=dir]
// Screenshots the built file over file://, several pages at a time. Exits 1 on console errors.
import { mkdirSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright"
import { walkFlow } from "./flows.mjs"

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [key, value = "true"] = a.replace(/^--/, "").split("=")
    return [key, value]
  }),
)
const list = (value, fallback) => (value ?? fallback).split(",")
const file =
  args.file ??
  fileURLToPath(new URL("../dist/design-lab.html", import.meta.url))
const out =
  args.out ?? fileURLToPath(new URL("../dist/screenshots", import.meta.url))
const SIZES = { desktop: [1360, 860], tablet: [834, 1112], phone: [390, 844] }
const HOST_BAR = { desktop: 38, tablet: 38, phone: 70 }
const EMPTY = args.empty === "true"
const FLOWS = ["checkout", "return-wash", "return-pool"]

const jobs = []
for (const variant of list(args.variants, "current,a,b,c"))
  for (const screen of list(
    args.screens,
    "dashboard,pool,management,items,checkout,return-wash,return-pool",
  ))
    for (const mode of list(args.modes, "light"))
      for (const width of list(args.widths, "desktop"))
        jobs.push({ variant, screen, mode, width })

mkdirSync(out, { recursive: true })
const browser = await chromium.launch()
const problems = []

async function run({ variant, screen, mode, width }) {
  const [w, h] = SIZES[width]
  const page = await browser.newPage({
    viewport: { width: w, height: h + HOST_BAR[width] },
    hasTouch: width !== "desktop",
  })
  const name = `${variant}-${screen}-${width}-${mode}${EMPTY ? "-leer" : ""}`
  page.setDefaultTimeout(6000)
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning")
      problems.push(`${name}: [${m.type()}] ${m.text().slice(0, 300)}`)
  })
  page.on("pageerror", (e) => problems.push(`${name}: ${e.message}`))
  try {
    await page.goto(
      `file://${file}#${variant}/${screen}/${mode}${EMPTY ? "/leer" : ""}`,
    )
    const frame = page.frameLocator("iframe")
    await frame.locator("h1, h2").first().waitFor({ timeout: 15000 })
    await page.waitForTimeout(700)
    const shot = (suffix = "") =>
      page.locator("iframe").screenshot({ path: `${out}/${name}${suffix}.png` })
    const overflow = await frame
      .locator("body")
      .evaluate((b) => b.ownerDocument.documentElement.scrollWidth - innerWidth)
    if (overflow > 0) problems.push(`${name}: page overflows by ${overflow}px`)
    if (args.steps === "true" && FLOWS.includes(screen)) {
      await walkFlow({ page, frame, variant, screen, shot })
    } else {
      await shot()
    }
  } catch (e) {
    problems.push(`${name}: ${e.message.split("\n").slice(0, 4).join(" | ")}`)
    await page.screenshot({ path: `${out}/FAILED-${name}.png` }).catch(() => {})
  }
  await page.close()
}

const queue = [...jobs]
await Promise.all(
  Array.from({ length: Number(args.parallel ?? 3) }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) await run(job)
  }),
)
await browser.close()
console.log(`${jobs.length} views, ${problems.length} problems`)
for (const p of [...new Set(problems)]) console.log(`- ${p}`)
process.exit(problems.length ? 1 : 0)
