import { defineTheme } from "@astryxdesign/core/theme"
import { neutralTheme } from "@astryxdesign/theme-neutral"

/**
 * C · Laufzettel — the app's own identity, finished. Keeps the Outfit face and
 * the fire orange of src/theme/appTheme.ts, but really ships the font, darkens
 * the orange until white text on it is readable, and replaces boxes and grey
 * surfaces with whitespace, hairlines and type size.
 */
export const laufzettelTheme = defineTheme({
  name: "lab-laufzettel",
  extends: neutralTheme,
  typography: {
    scale: { base: 16, ratio: 1.25 },
    body: { family: "Outfit Variable", fallbacks: "system-ui, sans-serif" },
    heading: { weight: "medium", weights: { 1: "medium", 2: "medium" } },
    code: { family: "Outfit Variable", fallbacks: "ui-monospace, monospace" },
  },
  radius: { base: 4, multiplier: 1.5 },
  tokens: {
    "--color-background-body": ["oklch(1 0 0)", "oklch(0.19 0.006 40)"],
    "--color-background-surface": ["oklch(1 0 0)", "oklch(0.19 0.006 40)"],
    "--color-background-card": ["oklch(1 0 0)", "oklch(0.23 0.008 40)"],
    "--color-background-popover": ["oklch(1 0 0)", "oklch(0.25 0.008 40)"],
    "--color-background-muted": [
      "oklch(0.972 0.003 40)",
      "oklch(0.245 0.008 40)",
    ],
    "--color-text-primary": ["oklch(0.24 0.012 40)", "oklch(0.95 0.005 40)"],
    "--color-text-secondary": ["oklch(0.5 0.012 40)", "oklch(0.74 0.01 40)"],
    "--color-icon-primary": ["oklch(0.24 0.012 40)", "oklch(0.95 0.005 40)"],
    "--color-icon-secondary": ["oklch(0.5 0.012 40)", "oklch(0.74 0.01 40)"],
    "--color-accent": ["oklch(0.56 0.183 36)", "oklch(0.72 0.165 42)"],
    "--color-on-accent": ["oklch(1 0 0)", "oklch(0.2 0.04 36)"],
    "--color-accent-muted": [
      "oklch(0.56 0.183 36 / 0.09)",
      "oklch(0.72 0.165 42 / 0.16)",
    ],
    "--color-text-accent": ["oklch(0.53 0.178 36)", "oklch(0.78 0.14 45)"],
    "--color-icon-accent": ["oklch(0.53 0.178 36)", "oklch(0.78 0.14 45)"],
    "--color-border": ["oklch(0.915 0.004 40)", "oklch(0.32 0.008 40)"],
    "--color-border-emphasized": ["oklch(0.8 0.008 40)", "oklch(0.46 0.01 40)"],
    "--focus-outline-color": ["oklch(0.56 0.183 36)", "oklch(0.78 0.14 45)"],
    "--size-element-sm": "36px",
    "--size-element-md": "44px",
    "--size-element-lg": "52px",
  },
  components: {
    button: {
      base: { fontWeight: "500" },
      "size:md": { paddingInline: "12px" },
      "size:lg": { paddingInline: "20px" },
    },
    "checkbox-label": { base: { color: "var(--color-text-primary)" } },
    // hairline track: the fill carries the information
    "progress-bar-track": {
      base: { backgroundColor: "var(--color-border)", height: "4px" },
    },
  },
})
