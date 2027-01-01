import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { Check } from "lucide-react"
import { useCountdown } from "#/clothing/wizard/useCountdown"
import { useFocusMode } from "#/components/layout/FocusModeContext"
import { countLabel } from "#/lib/countLabel"

const REDIRECT_SECONDS = 15

interface SuccessScreenProps {
  title: string
  message: string
  counts: { label: string; count: number }[]
  restartLabel: string
  onLeave: () => void
  onRestart: () => void
}

/** Ends a guided task and returns to the overview on its own. */
export default function SuccessScreen({
  title,
  message,
  counts,
  restartLabel,
  onLeave,
  onRestart,
}: SuccessScreenProps) {
  useFocusMode()
  const secondsLeft = useCountdown(REDIRECT_SECONDS, onLeave)

  return (
    <div className="bg-body flex min-h-dvh flex-col items-center justify-center gap-6 p-6 text-center">
      <span className="flex size-28 items-center justify-center rounded-full bg-(--color-bar) text-(--color-stripe)">
        <Check className="size-16" strokeWidth={3} aria-hidden="true" />
      </span>
      <div className="flex max-w-xl flex-col gap-2">
        <Heading level={1}>{title}</Heading>
        <Text color="secondary">{message}</Text>
      </div>
      <dl className="flex gap-10">
        {counts.map(({ label, count }) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-secondary">{label}</dt>
            <dd className="font-heading text-5xl font-bold tabular-nums">
              {count}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex w-full max-w-sm flex-col gap-3">
        <Button
          label="Zur Übersicht"
          variant="primary"
          size="lg"
          onClick={onLeave}
        />
        <Button label={restartLabel} size="lg" onClick={onRestart} />
      </div>
      <Text type="supporting">
        Weiterleitung zur Übersicht in{" "}
        {countLabel(secondsLeft, "Sekunde", "Sekunden")}…
      </Text>
    </div>
  )
}
