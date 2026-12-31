import { formatDate, formatDateTime, toValidDate } from "#/lib/date"

type FormattedDateProps = {
  value: string | Date
  fallback?: string
  locale?: string
  showTime?: boolean
}

export default function FormattedDate({
  value,
  fallback = "-",
  locale,
  showTime = false,
}: FormattedDateProps) {
  const date = toValidDate(value)

  if (date === null) {
    return <span>{fallback}</span>
  }

  const formatted = showTime
    ? formatDateTime(date, locale)
    : formatDate(date, locale)

  if (formatted === null) {
    return <span>{fallback}</span>
  }

  return <time dateTime={date.toISOString()}>{formatted}</time>
}
