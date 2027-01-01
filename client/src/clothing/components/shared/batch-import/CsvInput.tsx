import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { TextArea } from "@astryxdesign/core/TextArea"
import type { ReactNode } from "react"

interface CsvInputProps {
  title: string
  /** The values of a line in order. */
  format: ReactNode
  example: string
  placeholder: string
  value: string
  onChange: (value: string) => void
  onPreview: () => void
}

/** Explains the expected lines and takes them in. */
export default function CsvInput({
  title,
  format,
  example,
  placeholder,
  value,
  onChange,
  onPreview,
}: CsvInputProps) {
  return (
    <div className="flex flex-col gap-3">
      <Heading level={2}>{title}</Heading>
      <Text as="p" color="secondary">
        Eine Zeile pro Eintrag, Werte mit Komma getrennt. Werte mit * sind
        Pflichtfelder.
      </Text>
      <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-[auto_minmax(0,1fr)]">
        <dt className="text-secondary">Aufbau</dt>
        <dd className="wrap-anywhere">{format}</dd>
        <dt className="text-secondary">Beispiel</dt>
        <dd className="wrap-anywhere">{example}</dd>
      </dl>
      <TextArea
        label="CSV-Daten"
        placeholder={placeholder}
        rows={8}
        value={value}
        onChange={onChange}
      />
      <div className="flex justify-end">
        <Button
          label="Vorschau"
          variant="secondary"
          onClick={onPreview}
          isDisabled={!value.trim()}
        />
      </div>
    </div>
  )
}
