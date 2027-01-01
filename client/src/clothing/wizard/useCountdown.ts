import { useEffect, useEffectEvent, useState } from "react"

/** Counts down once per second and calls `onElapsed` at zero. */
export function useCountdown(seconds: number, onElapsed: () => void): number {
  const [secondsLeft, setSecondsLeft] = useState(seconds)
  const handleElapsed = useEffectEvent(onElapsed)

  useEffect(() => {
    if (secondsLeft <= 0) {
      handleElapsed()
      return
    }
    const id = setTimeout(() => setSecondsLeft((left) => left - 1), 1000)
    return () => clearTimeout(id)
  }, [secondsLeft])

  return secondsLeft
}
