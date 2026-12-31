import { defineTheme } from "@astryxdesign/core/theme"
import { schalterTheme } from "./schalter"

/**
 * A · Rot — variant A in the colours of feuerwehr-quickborn.de: its header red
 * (#c00000), its yellow accent and its near-black navy text. Type, sizes and
 * layout come from Schalter.
 */
const RED = "#c00000"
const YELLOW = "#fff23d"
const INK = "#031530"

export const schalterRotTheme = defineTheme({
  name: "lab-schalter-rot",
  extends: schalterTheme,
  localTokens: {
    "--lab-bar": RED,
    "--lab-on-bar": "oklch(1 0 0)",
    "--lab-on-bar-soft": "oklch(0.93 0.03 29)",
    "--lab-stripe": YELLOW,
    "--lab-on-stripe": INK,
    // A red circle would read as a failure.
    "--lab-done": INK,
  },
  tokens: {
    "--color-background-body": [
      "oklch(0.965 0.003 29)",
      "oklch(0.17 0.008 29)",
    ],
    "--color-background-surface": ["oklch(1 0 0)", "oklch(0.215 0.01 29)"],
    "--color-background-card": ["oklch(1 0 0)", "oklch(0.235 0.011 29)"],
    "--color-background-popover": ["oklch(1 0 0)", "oklch(0.26 0.012 29)"],
    "--color-background-muted": [
      "oklch(0.94 0.005 29)",
      "oklch(0.29 0.013 29)",
    ],
    "--color-text-primary": [INK, "oklch(0.97 0.003 29)"],
    "--color-text-secondary": ["oklch(0.45 0.03 258)", "oklch(0.78 0.01 29)"],
    "--color-icon-primary": [INK, "oklch(0.97 0.003 29)"],
    "--color-icon-secondary": ["oklch(0.45 0.03 258)", "oklch(0.78 0.01 29)"],
    "--color-accent": [RED, "oklch(0.56 0.215 29)"],
    "--color-on-accent": ["oklch(1 0 0)", "oklch(1 0 0)"],
    "--color-accent-muted": ["rgb(192 0 0 / 0.09)", "oklch(0.6 0.2 29 / 0.24)"],
    "--color-text-accent": [RED, "oklch(0.75 0.14 27)"],
    "--color-icon-accent": [RED, "oklch(0.75 0.14 27)"],
    "--color-border": ["oklch(0.89 0.006 29)", "oklch(0.35 0.014 29)"],
    "--color-border-emphasized": [
      "oklch(0.74 0.012 29)",
      "oklch(0.49 0.018 29)",
    ],
    "--focus-outline-color": ["oklch(0.55 0.19 258)", YELLOW],
    "--color-neutral": [
      "oklch(0.25 0.03 29 / 0.09)",
      "oklch(0.8 0.02 29 / 0.16)",
    ],
  },
})

/** Inside the red bar, where the usual dark greys are too faint. */
export const schalterRotBarTheme = defineTheme({
  name: "lab-schalter-rot-bar",
  extends: schalterRotTheme,
  tokens: {
    "--color-text-primary": ["oklch(1 0 0)", "oklch(1 0 0)"],
    "--color-text-secondary": ["oklch(0.95 0.02 29)", "oklch(0.95 0.02 29)"],
    "--color-icon-primary": ["oklch(1 0 0)", "oklch(1 0 0)"],
    "--color-icon-secondary": ["oklch(0.95 0.02 29)", "oklch(0.95 0.02 29)"],
    "--color-neutral": ["oklch(0 0 0 / 0.22)", "oklch(0 0 0 / 0.22)"],
    "--color-accent": [YELLOW, YELLOW],
    "--color-on-accent": [INK, INK],
  },
})
