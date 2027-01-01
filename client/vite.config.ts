import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import { devtools } from "@tanstack/devtools-vite"

import { tanstackRouter } from "@tanstack/router-plugin/vite"

import viteReact from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { VitePWA } from "vite-plugin-pwa"

// The screenshot run has a server of its own.
const apiTarget = process.env.API_PROXY_TARGET ?? "http://localhost:8080"

const config = defineConfig({
  resolve: {
    alias: [
      {
        find: /^#\//,
        replacement: fileURLToPath(new URL("./src/", import.meta.url)),
      },
    ],
  },
  server: {
    // Development only; in production the server serves the client itself. The Host header is kept so
    // that the server builds its OpenID Connect redirect URIs for port 3000.
    proxy: {
      "/api": {
        target: apiTarget,
      },
      "/privacy-policy": {
        target: apiTarget,
        changeOrigin: true,
      },
      "/oauth2": {
        target: apiTarget,
      },
      "/login/oauth2": {
        target: apiTarget,
      },
    },
  },
  build: {
    outDir: "./../server/src/main/resources/static",
    emptyOutDir: true,
  },
  plugins: [
    devtools(),
    tailwindcss(),
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    viteReact(),
    VitePWA({
      registerType: "autoUpdate",
      // Use the existing public/manifest.json instead of auto-generating one
      manifest: false,
      workbox: {
        globPatterns: ["assets/**/*.{js,css,woff2}"],
        navigateFallback: null,
      },
    }),
  ],
})

export default config
