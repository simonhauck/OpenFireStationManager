import { defineTheme } from "@astryxdesign/core/theme"
import { neutralTheme } from "@astryxdesign/theme-neutral"

/**
 * The colours come from the gear itself: the dark blue cloth and the yellow
 * reflective stripe of a firefighter's jacket.
 */
const CLOTH = "oklch(0.28 0.065 258)"
const STRIPE = "oklch(0.9 0.185 108)"

/** Large type and 48-60 px controls for tablets and gloved hands. */
export const appTheme = defineTheme({
  name: "open-fire-station",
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
    "--color-accent": [CLOTH, STRIPE],
    "--color-on-accent": ["oklch(1 0 0)", "oklch(0.2 0.05 258)"],
    "--color-accent-muted": [
      "oklch(0.28 0.065 258 / 0.1)",
      "oklch(0.9 0.185 108 / 0.16)",
    ],
    "--color-text-accent": ["oklch(0.4 0.13 258)", STRIPE],
    "--color-icon-accent": ["oklch(0.4 0.13 258)", STRIPE],
    "--color-neutral": [
      "oklch(0.28 0.065 258 / 0.1)",
      "oklch(0.8 0.06 258 / 0.16)",
    ],
    // Astryx uses this for error text, error borders and focus rings. Dark
    // mode needs the lighter tone so it stays readable on dark surfaces.
    "--color-error": ["oklch(0.48 0.2 25.3313)", "oklch(0.8 0.12 25.3313)"],
    "--color-border": ["oklch(0.88 0.014 258)", "oklch(0.35 0.04 258)"],
    "--color-border-emphasized": [
      "oklch(0.74 0.025 258)",
      "oklch(0.48 0.045 258)",
    ],
    "--focus-outline-color": ["oklch(0.55 0.19 258)", STRIPE],
    // Condensed type runs small, so the page title gets an extra step.
    "--text-heading-1-size": "clamp(2rem, 1.6rem + 1.6vw, 2.75rem)",
    "--text-heading-1-leading": "1.1",
    "--size-element-sm": "40px",
    "--size-element-md": "48px",
    "--size-element-lg": "60px",
  },
  localTokens: {
    // The bar and the main action panel look the same in both modes.
    "--color-bar": CLOTH,
    "--color-on-bar": "oklch(0.98 0.005 258)",
    "--color-on-bar-soft": "oklch(0.82 0.03 258)",
    "--color-stripe": STRIPE,
    "--color-on-stripe": CLOTH,
    // Solid destructive button treatment (see components.button below). The
    // neutral theme paints destructive buttons as a red tint, which reads like
    // a secondary button; a solid red fill with white content is unmistakably
    // destructive. The red is deep enough that white text clears 4.5:1.
    "--color-destructive-solid": "oklch(0.58 0.22 25.3313)",
    "--color-on-destructive-solid": "oklch(1 0 0)",
    "--color-destructive-solid-overlay-hover": "oklch(1 0 0 / 0.08)",
    "--color-destructive-solid-overlay-pressed": "oklch(1 0 0 / 0.16)",
  },
  adaptations: {
    rules: [
      {
        when: { pointer: "coarse" },
        value: { tokens: { "--size-element-sm": "44px" } },
      },
    ],
  },
  components: {
    button: {
      base: { fontWeight: "600" },
      "size:md": { paddingInline: "14px" },
      "size:lg": { paddingInline: "20px" },
      // Hover and pressed states wash the solid fill with white.
      "variant:destructive": {
        backgroundColor: "var(--color-destructive-solid)",
        color: "var(--color-on-destructive-solid)",
        "--color-overlay-hover": "var(--color-destructive-solid-overlay-hover)",
        "--color-overlay-pressed":
          "var(--color-destructive-solid-overlay-pressed)",
      },
    },
    "checkbox-label": { base: { color: "var(--color-text-primary)" } },
    "top-nav": {
      base: {
        backgroundColor: "var(--color-bar)",
        color: "var(--color-on-bar)",
      },
    },
    // Chips are rounded rectangles, not pills.
    badge: {
      base: {
        borderRadius: "4px",
      },
      // Astryx's neutral badge is a solid grey block. The app uses neutral
      // badges for informational chips (sizes, type categories, roles), so a
      // tinted chip reads better and keeps dark mode from looking washed out.
      "variant:neutral": {
        backgroundColor: "var(--color-neutral)",
        borderColor: "var(--color-border)",
        borderStyle: "solid",
        borderWidth: "1px",
        color: "var(--color-text-primary)",
      },
    },
    // `<Text color="error">` for inline error copy (e.g. a failed delete
    // inside a dialog). Astryx's built-in text colors have no error tone;
    // this maps one to the theme's --color-error pair.
    text: {
      "color:error": {
        color: "var(--color-error)",
      },
    },
  },
})
