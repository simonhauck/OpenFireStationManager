import { devices, type Project } from "@playwright/test"

/** What both kinds of screenshot runs have in common. */
export const BROWSER = {
  ...devices["Desktop Chrome"],
  locale: "de-DE",
  contextOptions: { reducedMotion: "reduce" },
} as const

export const SCREENS: Project[] = [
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
]
