// Contrast of the current theme's key colour pairs, measured by the browser.
import { chromium } from "playwright"

const pairs = {
  "white on accent button (light+dark)": [
    "oklch(1 0 0)",
    "oklch(0.642 0.1691 38.5815)",
  ],
  "accent link on page body, light": [
    "oklch(0.6397 0.172 36.4421)",
    "oklch(0.9383 0.0042 236.4993)",
  ],
  "accent link on muted table surface, light": [
    "oklch(0.6397 0.172 36.4421)",
    "oklch(0.9846 0.0017 247.8389)",
  ],
  "secondary text on page body, light": [
    "oklch(0.551 0.0234 264.3637)",
    "oklch(0.9383 0.0042 236.4993)",
  ],
  "secondary text on muted, dark": ["oklch(0.5999 0 0)", "oklch(0.245 0 0)"],
  "page body vs. muted panel, light": [
    "oklch(0.9383 0.0042 236.4993)",
    "oklch(0.9846 0.0017 247.8389)",
  ],
  "C: white on accent": ["oklch(1 0 0)", "oklch(0.56 0.183 36)"],
}
const b = await chromium.launch()
const p = await b.newPage()
console.log(
  await p.evaluate((pairs) => {
    const x = document
      .createElement("canvas")
      .getContext("2d", { willReadFrequently: true })
    const lum = (c) => {
      x.fillStyle = c
      x.fillRect(0, 0, 1, 1)
      const [r, g, b] = [...x.getImageData(0, 0, 1, 1).data].map((v) => {
        const c = v / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    return Object.entries(pairs)
      .map(([k, [a, b]]) => {
        const [l, d] = [lum(a), lum(b)].sort((m, n) => n - m)
        return `${k}: ${((l + 0.05) / (d + 0.05)).toFixed(2)}`
      })
      .join("\n")
  }, pairs),
)
await b.close()
