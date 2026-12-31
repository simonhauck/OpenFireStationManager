import { defineTheme } from "@astryxdesign/core/theme"
import { neutralTheme } from "@astryxdesign/theme-neutral"

/**
 * A · Schalter — the counter in the gear room. Colours come from the gear
 * itself: the dark blue cloth and the yellow reflective stripe of a HuPF
 * jacket. Large type and 48-60 px controls for tablets and gloved hands.
 */
const NAVY = "oklch(0.28 0.065 258)"
const STRIPE = "oklch(0.9 0.185 108)"

export const schalterTheme = defineTheme({
  name: "lab-schalter",
  extends: neutralTheme,
  typography: {
    scale: { base: 17, ratio: 1.2 },
    body: { family: "Barlow", fallbacks: "system-ui, sans-serif" },
    heading: {
      family: "Barlow Condensed",
      fallbacks: "Barlow, system-ui, sans-serif",
      weight: "bold",
      weights: { 1: "bold", 2: "bold", 3: "bold" },
    },
    code: { family: "Barlow", fallbacks: "ui-monospace, monospace" },
  },
  radius: { base: 4, multiplier: 1 },
  localTokens: {
    "--lab-bar": NAVY,
    "--lab-on-bar": "oklch(0.98 0.005 258)",
    "--lab-on-bar-soft": "oklch(0.82 0.03 258)",
    "--lab-stripe": STRIPE,
    "--lab-on-stripe": NAVY,
    "--lab-done": NAVY,
  },
  tokens: {
    "--color-background-body": [
      "oklch(0.955 0.007 258)",
      "oklch(0.18 0.03 258)",
    ],
    "--color-background-surface": ["oklch(1 0 0)", "oklch(0.225 0.035 258)"],
    "--color-background-card": ["oklch(1 0 0)", "oklch(0.245 0.038 258)"],
    "--color-background-popover": ["oklch(1 0 0)", "oklch(0.27 0.04 258)"],
    "--color-background-muted": [
      "oklch(0.93 0.012 258)",
      "oklch(0.29 0.042 258)",
    ],
    "--color-text-primary": ["oklch(0.23 0.045 258)", "oklch(0.96 0.008 258)"],
    "--color-text-secondary": [
      "oklch(0.46 0.035 258)",
      "oklch(0.77 0.025 258)",
    ],
    "--color-icon-primary": ["oklch(0.23 0.045 258)", "oklch(0.96 0.008 258)"],
    "--color-icon-secondary": [
      "oklch(0.46 0.035 258)",
      "oklch(0.77 0.025 258)",
    ],
    "--color-accent": [NAVY, STRIPE],
    "--color-on-accent": ["oklch(1 0 0)", "oklch(0.2 0.05 258)"],
    "--color-accent-muted": [
      "oklch(0.28 0.065 258 / 0.1)",
      "oklch(0.9 0.185 108 / 0.16)",
    ],
    "--color-text-accent": ["oklch(0.4 0.13 258)", STRIPE],
    "--color-icon-accent": ["oklch(0.4 0.13 258)", STRIPE],
    "--color-border": ["oklch(0.88 0.014 258)", "oklch(0.35 0.04 258)"],
    "--color-border-emphasized": [
      "oklch(0.74 0.025 258)",
      "oklch(0.48 0.045 258)",
    ],
    "--focus-outline-color": ["oklch(0.55 0.19 258)", STRIPE],
    // Condensed type runs small, so the page title gets an extra step.
    "--text-heading-1-size": "clamp(2rem, 1.6rem + 1.6vw, 2.75rem)",
    "--text-heading-1-leading": "1.1",
    "--color-neutral": [
      "oklch(0.28 0.065 258 / 0.1)",
      "oklch(0.8 0.06 258 / 0.16)",
    ],
    "--size-element-sm": "40px",
    "--size-element-md": "48px",
    "--size-element-lg": "60px",
  },
  components: {
    button: {
      base: { fontWeight: "600" },
      "size:md": { paddingInline: "14px" },
      "size:lg": { paddingInline: "20px" },
    },
    "checkbox-label": { base: { color: "var(--color-text-primary)" } },
    "top-nav": {
      base: {
        backgroundColor: "var(--lab-bar)",
        color: "var(--lab-on-bar)",
      },
    },
    "step-label": { base: { fontWeight: "600" } },
  },
})
