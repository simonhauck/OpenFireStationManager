/** @vitest-environment jsdom */
import { act, cleanup, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { useDebouncedText } from "./useDebouncedText"

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function setup() {
  const onCommit = vi.fn()
  const hook = renderHook(({ value }) => useDebouncedText(value, onCommit), {
    initialProps: { value: "" },
  })
  const type = (text: string) => act(() => hook.result.current[1](text))
  const pause = () => act(() => vi.advanceTimersByTime(300))
  return { ...hook, onCommit, type, pause }
}

describe("useDebouncedText", () => {
  it("shows typed text at once and commits it after a pause", () => {
    const { result, onCommit, type, pause } = setup()

    type("a")
    type("ab")

    expect(result.current[0]).toBe("ab")
    expect(onCommit).not.toHaveBeenCalled()
    pause()
    expect(onCommit.mock.calls).toEqual([["ab"]])
  })

  it("keeps text typed while the committed value comes back", () => {
    const { result, rerender, type, pause } = setup()

    type("ab")
    pause()
    type("abc")
    rerender({ value: "ab" })

    expect(result.current[0]).toBe("abc")
  })

  it("follows a value changed from outside", () => {
    const { result, rerender, type, pause } = setup()

    type("ab")
    pause()
    rerender({ value: "ab" })
    rerender({ value: "" })

    expect(result.current[0]).toBe("")
  })
})
