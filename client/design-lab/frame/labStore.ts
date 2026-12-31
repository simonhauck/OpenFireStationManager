import {
  type FrameMessage,
  type HostMessage,
  type LabState,
  screenForPath,
} from "@lab/protocol"
import { useSyncExternalStore } from "react"

let state: LabState = window.__LAB_FRAME__ ?? {
  variant: "current",
  screen: "dashboard",
  mode: "light",
  isEmpty: false,
}
const listeners = new Set<() => void>()
const scanListeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

export function getLabState(): LabState {
  return state
}

export function subscribeLab(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function onScanRequest(listener: () => void): () => void {
  scanListeners.add(listener)
  return () => scanListeners.delete(listener)
}

/** Applies a change made inside the frame and tells the switcher about it. */
export function patchLabState(patch: Partial<LabState>) {
  const changed = Object.entries(patch).some(
    ([key, value]) => state[key as keyof LabState] !== value,
  )
  if (!changed) return
  state = { ...state, ...patch }
  const message: FrameMessage = { source: "lab-frame", type: "state", patch }
  window.parent.postMessage(message, "*")
  emit()
}

/** Paths outside the lab, e.g. /members, are reported instead of followed. */
let onOutOfScope: (path: string) => void = () => {}
export function setOutOfScopeHandler(handler: (path: string) => void) {
  onOutOfScope = handler
}

/** Navigates a variant with the application's real paths. */
export function labNavigate(path: string) {
  const screen = screenForPath(path)
  if (!screen) {
    onOutOfScope(path)
    return
  }
  patchLabState({ screen })
}

export function useLabState(): LabState {
  return useSyncExternalStore(subscribeLab, getLabState)
}

window.addEventListener("message", (event: MessageEvent<HostMessage>) => {
  if (event.data?.source !== "lab-host") return
  if (event.data.type === "scan") {
    for (const listener of scanListeners) listener()
    return
  }
  state = event.data.state
  emit()
})
