import { useEffect, useEffectEvent, useState } from "react"

const DELAY_MS = 300

/**
 * Text state for an input whose value is kept elsewhere, for example in the
 * URL. Typed text shows at once and is committed after a pause.
 */
export function useDebouncedText(
  value: string,
  onCommit: (text: string) => void,
) {
  const [text, setText] = useState(value)
  const [committed, setCommitted] = useState(value)
  const [previousValue, setPreviousValue] = useState(value)

  if (value !== previousValue) {
    setPreviousValue(value)
    // Our own commit coming back must not overwrite text typed meanwhile.
    if (value !== committed) {
      setCommitted(value)
      setText(value)
    }
  }

  const commit = useEffectEvent(() => {
    setCommitted(text)
    onCommit(text)
  })

  useEffect(() => {
    if (text === committed) return
    const timeout = setTimeout(commit, DELAY_MS)
    return () => clearTimeout(timeout)
  }, [text, committed])

  return [text, setText] as const
}
