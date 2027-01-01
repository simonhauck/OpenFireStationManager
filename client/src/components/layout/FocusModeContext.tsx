import {
  createContext,
  type ReactNode,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
} from "react"

interface FocusModeContextValue {
  isFocused: boolean
  enter: () => () => void
}

const FocusModeContext = createContext<FocusModeContextValue | undefined>(
  undefined,
)

/** Lets a guided task hide the navigation for as long as it is on screen. */
export function FocusModeProvider({ children }: { children: ReactNode }) {
  const [activeCount, setActiveCount] = useState(0)

  const value = useMemo(
    () => ({
      isFocused: activeCount > 0,
      enter: () => {
        setActiveCount((count) => count + 1)
        return () => setActiveCount((count) => count - 1)
      },
    }),
    [activeCount],
  )

  return (
    <FocusModeContext.Provider value={value}>
      {children}
    </FocusModeContext.Provider>
  )
}

function useFocusModeContext(): FocusModeContextValue {
  const context = useContext(FocusModeContext)
  if (!context) {
    throw new Error("Focus mode must be used within FocusModeProvider")
  }
  return context
}

export function useIsFocusMode(): boolean {
  return useFocusModeContext().isFocused
}

/** Hides the navigation and footer while the calling component is mounted. */
export function useFocusMode() {
  const { enter } = useFocusModeContext()
  // biome-ignore lint/correctness/useExhaustiveDependencies: enter changes with the count it updates; running once per mount is intended.
  useLayoutEffect(() => enter(), [])
}
