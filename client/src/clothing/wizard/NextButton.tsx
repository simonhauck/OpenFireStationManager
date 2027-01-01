import { Button } from "@astryxdesign/core/Button"

interface NextButtonProps {
  isDisabled?: boolean
  onClick: () => void
}

export default function NextButton({
  isDisabled = false,
  onClick,
}: NextButtonProps) {
  return (
    <Button
      label="Weiter"
      variant="primary"
      size="lg"
      isDisabled={isDisabled}
      onClick={onClick}
    />
  )
}
