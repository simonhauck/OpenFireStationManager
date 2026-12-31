import { readFileSync, rmSync, writeFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import { tanstackRouter } from "@tanstack/router-plugin/vite"
import viteReact from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

const labDir = fileURLToPath(new URL(".", import.meta.url))
const clientDir = resolve(labDir, "..")
const outDir = process.env.LAB_OUT_DIR ?? join(labDir, "dist")
const outFile =
  process.env.LAB_OUT_FILE ??
  "/opt/data/projects/ofsm-design-lab/design-lab.html"

/**
 * Keeps production modules untouched while running them in the lab:
 * - `src/styles.css` is loaded by the lab as a string and only applied while
 *   "Aktuell" is active, so the side-effect import in __root.tsx is dropped.
 * - The TanStack devtools button is stripped, as it is in production builds.
 */
function isolateProductionCode(): Plugin {
  return {
    name: "lab-isolate-production",
    enforce: "pre",
    resolveId(source, importer) {
      if (source === "../styles.css" && importer?.endsWith("__root.tsx")) {
        return "\0lab-empty-css"
      }
      if (
        /^@tanstack\/react-(devtools|query-devtools|router-devtools)$/.test(
          source,
        )
      ) {
        return "\0lab-devtools"
      }
    },
    load(id) {
      if (id === "\0lab-empty-css") return "export {}"
      if (id === "\0lab-devtools") {
        return `const Nothing = () => null
export { Nothing as TanStackDevtools, Nothing as ReactQueryDevtoolsPanel, Nothing as TanStackRouterDevtoolsPanel }`
      }
    },
  }
}

/** LAB_ONLY=a builds with the other variants stubbed, for parallel work. */
function onlyVariant(): Plugin {
  const only = process.env.LAB_ONLY
  return {
    name: "lab-only-variant",
    enforce: "pre",
    resolveId(source) {
      const variant = /^@lab\/variants\/([abc])$/.exec(source)?.[1]
      if (only && variant && variant !== only) return "\0lab-stub"
    },
    load(id) {
      if (id === "\0lab-stub") return "export default () => null"
    },
  }
}

/** Folds the single JS chunk into the HTML so the file opens from file://. */
function singleFile(): Plugin {
  return {
    name: "lab-single-file",
    apply: "build",
    enforce: "post",
    writeBundle(_options, bundle) {
      const files = Object.values(bundle)
      const chunks = files.filter((f) => f.type === "chunk")
      const css = files.filter((f) => f.fileName.endsWith(".css"))
      const html = readFileSync(join(outDir, "design-lab/index.html"), "utf8")
      if (chunks.length !== 1 || css.length > 0) {
        throw new Error(
          `Expected one JS chunk and no CSS file, got ${files.map((f) => f.fileName).join(", ")}`,
        )
      }
      const js = chunks[0].code
        .replaceAll("</script", "<\\/script")
        .replaceAll("<!--", "<\\!--")
      const page = html
        .replace(/<script type="module"[^>]*><\/script>/, "")
        .replace(/<link rel="modulepreload"[^>]*>/g, "")
        .replace("</body>", () => `<script type="module">${js}</script></body>`)
      writeFileSync(outFile, page)
      rmSync(outDir, { recursive: true, force: true })
      console.log(`${outFile} (${(page.length / 1e6).toFixed(1)} MB)`)
    },
  }
}

export default defineConfig({
  root: clientDir,
  publicDir: false,
  resolve: {
    alias: [
      { find: /^#\//, replacement: `${clientDir}/src/` },
      { find: /^@lab\//, replacement: labDir },
    ],
    dedupe: ["react", "react-dom"],
  },
  define: {
    "import.meta.env.VITE_API_BASE_URL": JSON.stringify("http://mock.local"),
  },
  build: {
    outDir,
    emptyOutDir: true,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    cssCodeSplit: false,
    modulePreload: false,
    chunkSizeWarningLimit: 10_000,
    rolldownOptions: {
      input: join(labDir, "index.html"),
      output: { codeSplitting: false },
    },
  },
  plugins: [
    isolateProductionCode(),
    onlyVariant(),
    tailwindcss(),
    tanstackRouter({ target: "react", autoCodeSplitting: false }),
    viteReact(),
    singleFile(),
  ],
})
