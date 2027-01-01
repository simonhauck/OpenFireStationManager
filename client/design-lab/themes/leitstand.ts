import { defineTheme } from "@astryxdesign/core/theme"
import { neutralTheme } from "@astryxdesign/theme-neutral"

/**
 * B · Leitstand — an operations console. Neutral, compact and quiet, so the
 * only strong colours on screen are states: amber for scarce, red for none.
 * That is why the interactive accent is an ink blue and not the fire orange.
 */
export const leitstandTheme = defineTheme({
  name: "lab-leitstand",
  extends: neutralTheme,
  typography: {
    scale: { base: 14, ratio: 1.15 },
    body: { family: "IBM Plex Sans", fallbacks: "system-ui, sans-serif" },
    heading: { weight: "semibold" },
    code: { family: "IBM Plex Mono", fallbacks: "ui-monospace, monospace" },
  },
  radius: { base: 4, multiplier: 0.5 },
  tokens: {
    "--color-background-body": [
      "oklch(0.965 0.003 230)",
      "oklch(0.185 0.008 230)",
    ],
    "--color-background-surface": ["oklch(1 0 0)", "oklch(0.215 0.009 230)"],
    "--color-background-card": ["oklch(1 0 0)", "oklch(0.23 0.01 230)"],
    "--color-background-popover": ["oklch(1 0 0)", "oklch(0.26 0.011 230)"],
    "--color-background-muted": [
      "oklch(0.95 0.005 230)",
      "oklch(0.26 0.011 230)",
    ],
    "--color-text-primary": ["oklch(0.25 0.015 230)", "oklch(0.93 0.006 230)"],
    "--color-text-secondary": [
      "oklch(0.49 0.018 230)",
      "oklch(0.72 0.013 230)",
    ],
    "--color-icon-primary": ["oklch(0.25 0.015 230)", "oklch(0.93 0.006 230)"],
    "--color-icon-secondary": [
      "oklch(0.49 0.018 230)",
      "oklch(0.72 0.013 230)",
    ],
    "--color-accent": ["oklch(0.48 0.12 245)", "oklch(0.72 0.12 240)"],
    "--color-on-accent": ["oklch(1 0 0)", "oklch(0.18 0.03 245)"],
    "--color-accent-muted": [
      "oklch(0.48 0.12 245 / 0.1)",
      "oklch(0.72 0.12 240 / 0.18)",
    ],
    "--color-text-accent": ["oklch(0.45 0.12 245)", "oklch(0.79 0.1 240)"],
    "--color-icon-accent": ["oklch(0.45 0.12 245)", "oklch(0.79 0.1 240)"],
    "--color-border": ["oklch(0.895 0.006 230)", "oklch(0.31 0.012 230)"],
    "--color-border-emphasized": [
      "oklch(0.78 0.012 230)",
      "oklch(0.44 0.015 230)",
    ],
    "--focus-outline-color": ["oklch(0.55 0.16 245)", "oklch(0.79 0.1 240)"],
    "--size-element-sm": "26px",
    "--size-element-md": "32px",
    "--size-element-lg": "38px",
  },
  adaptations: {
    rules: [
      {
        when: { pointer: "coarse" },
        value: {
          tokens: {
            "--size-element-sm": "40px",
            "--size-element-md": "44px",
            "--size-element-lg": "48px",
          },
        },
      },
    ],
  },
  components: {
    "checkbox-label": { base: { color: "var(--color-text-primary)" } },
    "table-header-cell": {
      base: {
        backgroundColor: "var(--color-background-muted)",
        color: "var(--color-text-secondary)",
        fontSize: "var(--font-size-sm)",
      },
    },
  },
})
