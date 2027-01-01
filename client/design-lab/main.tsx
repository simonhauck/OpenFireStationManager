import { startHost } from "@lab/host/host"
import "@lab/frame/earlySetup"

if (window.__LAB_FRAME__) {
  void import("@lab/frame/frame").then(({ startFrame }) => startFrame())
} else {
  startHost()
}
