import {
  type FrameMessage,
  type HostMessage,
  type LabState,
  type Mode,
  SCREENS,
  type ScreenId,
  VARIANTS,
  type VariantId,
} from "@lab/protocol"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { createRoot } from "react-dom/client"
import hostCss from "./host.css?inline"

/** `#b/items/dark` addresses a view, so a state can be linked or scripted. */
function stateFromHash(): LabState {
  const [variant, screen, mode, empty] = location.hash.slice(1).split("/")
  return {
    variant: VARIANTS.find((v) => v.id === variant)?.id ?? "current",
    screen: SCREENS.find((s) => s.id === screen)?.id ?? "dashboard",
    mode: mode === "dark" ? "dark" : "light",
    isEmpty: empty === "leer",
  }
}

function hashFor(state: LabState): string {
  const parts: string[] = [state.variant, state.screen, state.mode]
  if (state.isEmpty) parts.push("leer")
  return `#${parts.join("/")}`
}

function buildFrameHtml(pageHtml: string, state: LabState): string {
  const boot = `<script>window.__LAB_FRAME__=${JSON.stringify(state)}</script>`
  return pageHtml.replace("<head>", () => `<head>${boot}`)
}

function Host({ pageHtml }: { pageHtml: string }) {
  const [state, setState] = useState(stateFromHash)
  const [isPhone, setIsPhone] = useState(false)
  const frameRef = useRef<HTMLIFrameElement>(null)
  // The frame boots once; later changes arrive as messages.
  const frameHtml = useMemo(
    () => buildFrameHtml(pageHtml, stateFromHash()),
    [pageHtml],
  )

  const post = useCallback((message: HostMessage) => {
    frameRef.current?.contentWindow?.postMessage(message, "*")
  }, [])

  function change(patch: Partial<LabState>) {
    const next = { ...state, ...patch }
    setState(next)
    post({ source: "lab-host", type: "set", state: next })
  }

  useEffect(() => {
    try {
      history.replaceState(null, "", hashFor(state))
    } catch {
      // Some preview panes forbid history access; the hash is a convenience.
    }
  }, [state])

  useEffect(() => {
    function onMessage(event: MessageEvent<FrameMessage>) {
      if (event.source !== frameRef.current?.contentWindow) return
      const data = event.data
      if (data?.source !== "lab-frame" || data.type !== "state") return
      setState((current) => ({ ...current, ...data.patch }))
    }
    function onHashChange() {
      const next = stateFromHash()
      setState(next)
      post({ source: "lab-host", type: "set", state: next })
    }
    window.addEventListener("message", onMessage)
    window.addEventListener("hashchange", onHashChange)
    return () => {
      window.removeEventListener("message", onMessage)
      window.removeEventListener("hashchange", onHashChange)
    }
  }, [post])

  const isFlow =
    state.screen === "checkout" || state.screen.startsWith("return")

  return (
    <div className="lab">
      <div className="lab-bar" role="toolbar" aria-label="Design-Lab">
        <fieldset className="lab-variants" aria-label="Variante">
          {VARIANTS.map((variant) => (
            <button
              key={variant.id}
              type="button"
              aria-pressed={state.variant === variant.id}
              title={variant.name}
              onClick={() => change({ variant: variant.id as VariantId })}
            >
              <span className="lab-long">{variant.name}</span>
              <span className="lab-short">{variant.short}</span>
            </button>
          ))}
        </fieldset>
        <select
          aria-label="Ansicht"
          value={state.screen}
          onChange={(e) => change({ screen: e.target.value as ScreenId })}
        >
          {SCREENS.map((screen) => (
            <option key={screen.id} value={screen.id}>
              {screen.name}
            </option>
          ))}
        </select>
        <div className="lab-tools">
          <button
            type="button"
            className="lab-scan"
            disabled={!isFlow}
            title="Sendet einen Barcode, wie es der Handscanner tun würde"
            onClick={() => post({ source: "lab-host", type: "scan" })}
          >
            Scan <span className="lab-long">simulieren</span>
          </button>
          <button
            type="button"
            aria-pressed={state.isEmpty}
            title="Leere Datenbank zeigen"
            onClick={() => change({ isEmpty: !state.isEmpty })}
          >
            Leer
          </button>
          <button
            type="button"
            className="lab-phone"
            aria-pressed={isPhone}
            title="In Telefonbreite (390 px) zeigen"
            onClick={() => setIsPhone(!isPhone)}
          >
            Handy
          </button>
          <button
            type="button"
            aria-pressed={state.mode === "dark"}
            title="Hell / Dunkel"
            onClick={() => {
              const mode: Mode = state.mode === "dark" ? "light" : "dark"
              change({ mode })
            }}
          >
            Dunkel
          </button>
        </div>
      </div>
      <div className={isPhone ? "lab-stage is-phone" : "lab-stage"}>
        <iframe ref={frameRef} title="Vorschau" srcDoc={frameHtml} />
      </div>
    </div>
  )
}

export function startHost() {
  // Captured before rendering: the frame runs this very same file.
  const pageHtml = `<!doctype html>${document.documentElement.outerHTML}`
  const style = document.createElement("style")
  style.textContent = hostCss
  document.head.append(style)
  const root = document.getElementById("app")
  if (!root) throw new Error("Missing #app")
  createRoot(root).render(<Host pageHtml={pageHtml} />)
}
