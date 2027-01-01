import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { ProgressBar } from "@astryxdesign/core/ProgressBar"
import type { ReactNode } from "react"
import BarScope from "#/components/layout/BarScope"
import { useFocusMode } from "#/components/layout/FocusModeContext"

interface FocusFrameProps {
  /** Name of the task, the same on every step. */
  title: string
  /** What the person decides or does on this step. */
  question: string
  step: number
  stepCount: number
  onCancel: () => void
  onBack: () => void
  isBackDisabled?: boolean
  /** The one button that moves the task forward. */
  primary: ReactNode
  children: ReactNode
}

/** One step of a guided task: no navigation, one question, a fixed action bar. */
export default function FocusFrame({
  title,
  question,
  step,
  stepCount,
  onCancel,
  onBack,
  isBackDisabled = false,
  primary,
  children,
}: FocusFrameProps) {
  useFocusMode()
  const progress = `Schritt ${step} von ${stepCount}`

  return (
    <div className="bg-body flex h-dvh flex-col">
      <header className="bg-(--color-bar) text-(--color-on-bar)">
        <BarScope>
          <div className="mx-auto flex w-full max-w-[960px] flex-col gap-2 px-4 pt-2 pb-3 sm:px-6">
            <div className="flex min-h-12 items-center justify-between gap-3">
              <span className="font-heading min-w-0 text-xl leading-tight font-bold text-(--color-on-bar)">
                {title}
              </span>
              <div className="shrink-0">
                <Button label="Abbrechen" variant="ghost" onClick={onCancel} />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="shrink-0 text-sm text-(--color-on-bar-soft) tabular-nums">
                {progress}
              </span>
              <div className="flex-1">
                <ProgressBar
                  label={progress}
                  isLabelHidden
                  value={step}
                  max={stepCount}
                />
              </div>
            </div>
          </div>
        </BarScope>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[960px] flex-col gap-5 px-4 py-5 sm:px-6 sm:py-8">
          <Heading level={1}>{question}</Heading>
          {children}
        </div>
      </div>

      <div className="border-border bg-surface border-t">
        <div className="mx-auto flex w-full max-w-[960px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Button
            label="Zurück"
            size="lg"
            isDisabled={isBackDisabled}
            onClick={onBack}
          />
          <div className="flex min-w-0 flex-1 justify-end *:w-full sm:flex-none sm:*:min-w-64">
            {primary}
          </div>
        </div>
      </div>
    </div>
  )
}
