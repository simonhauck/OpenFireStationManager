import { useToast } from "@astryxdesign/core/Toast"

/** Says that booking failed; the person stays on the review and can retry. */
export function useSubmitErrorToast() {
  const showToast = useToast()

  return () =>
    showToast({
      body: "Fehler beim Abschließen des Vorgangs. Bitte erneut versuchen.",
      type: "error",
      isAutoHide: true,
    })
}
