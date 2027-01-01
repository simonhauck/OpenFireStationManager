import { Button } from "@astryxdesign/core/Button"

interface ConfirmButtonProps {
  isPending: boolean
  isDisabled?: boolean
  onClick: () => void
}

/** Books the whole task; the last button before the success screen. */
export default function ConfirmButton({
  isPending,
  isDisabled = false,
  onClick,
}: ConfirmButtonProps) {
  return (
    <Button
      label="Bestätigen"
      variant="primary"
      size="lg"
      isLoading={isPending}
      isDisabled={isPending || isDisabled}
      onClick={onClick}
    />
  )
}
